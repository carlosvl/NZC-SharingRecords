public with sharing class ObjectSharingController {
    // Allowlist: the client sends an object name, so only these two are ever queried.
    // NZC API names verified in org AF9.
    private static final Map<String, String> SHARE_OBJECTS = new Map<String, String>{
        'StnryAssetEnvrSrc' => 'StnryAssetEnvrSrcShare',
        'VehicleAssetEmssnSrc' => 'VehicleAssetEmssnSrcShare',
        'Scope3EmssnSrc' => 'Scope3EmssnSrcShare'
    };
    private static final Integer MAX_ROWS = 200;

    public class ShareRow {
        @AuraEnabled public Id id;
        @AuraEnabled public Id parentId;
        @AuraEnabled public String parentName;
        @AuraEnabled public Id userOrGroupId;
        @AuraEnabled public String userOrGroupName;
        @AuraEnabled public String accessLevel;
        @AuraEnabled public String rowCause;
        @AuraEnabled public Datetime lastModifiedDate;
    }

    public class SharingInfo {
        @AuraEnabled public String objectApiName;
        @AuraEnabled public String label;
        @AuraEnabled public String internalSharingModel;
        @AuraEnabled public String externalSharingModel;
        @AuraEnabled public List<ShareRow> shares = new List<ShareRow>();
    }

    @AuraEnabled
    public static SharingInfo getSharingInfo(String objectApiName) {
        String shareObject = SHARE_OBJECTS.get(objectApiName);
        if (shareObject == null) {
            throw new AuraHandledException('Unsupported object: ' + objectApiName);
        }
        try {
            SharingInfo info = new SharingInfo();
            info.objectApiName = objectApiName;

            List<EntityDefinition> defs = [
                SELECT Label, InternalSharingModel, ExternalSharingModel
                FROM EntityDefinition WHERE QualifiedApiName = :objectApiName LIMIT 1
            ];
            if (!defs.isEmpty()) {
                info.label = defs[0].Label;
                info.internalSharingModel = defs[0].InternalSharingModel;
                info.externalSharingModel = defs[0].ExternalSharingModel;
            }

            // shareObject comes from the allowlist above, never from the client.
            String soql = 'SELECT Id, ParentId, UserOrGroupId, AccessLevel, RowCause, LastModifiedDate FROM '
                + shareObject + ' ORDER BY LastModifiedDate DESC LIMIT ' + MAX_ROWS;
            List<SObject> rows = Database.query(soql, AccessLevel.USER_MODE);

            Set<Id> ids = new Set<Id>();
            for (SObject r : rows) {
                ids.add((Id) r.get('UserOrGroupId'));
            }
            Map<Id, String> names = new Map<Id, String>();
            for (User u : [SELECT Id, Name FROM User WHERE Id IN :ids]) {
                names.put(u.Id, u.Name);
            }
            for (Group g : [SELECT Id, Name, DeveloperName, Type FROM Group WHERE Id IN :ids]) {
                names.put(g.Id, String.isNotBlank(g.Name) ? g.Name : g.Type + ': ' + g.DeveloperName);
            }

            Set<Id> parentIds = new Set<Id>();
            for (SObject r : rows) {
                parentIds.add((Id) r.get('ParentId'));
            }
            Map<Id, String> parentNames = new Map<Id, String>();
            // objectApiName is allowlisted (a key of SHARE_OBJECTS).
            for (SObject p : Database.queryWithBinds(
                'SELECT Id, Name FROM ' + objectApiName + ' WHERE Id IN :parentIds',
                new Map<String, Object>{ 'parentIds' => parentIds },
                AccessLevel.USER_MODE
            )) {
                parentNames.put(p.Id, (String) p.get('Name'));
            }

            for (SObject r : rows) {
                ShareRow s = new ShareRow();
                s.id = r.Id;
                s.parentId = (Id) r.get('ParentId');
                s.parentName = parentNames.get(s.parentId);
                s.userOrGroupId = (Id) r.get('UserOrGroupId');
                s.userOrGroupName = names.get(s.userOrGroupId);
                s.accessLevel = (String) r.get('AccessLevel');
                s.rowCause = (String) r.get('RowCause');
                s.lastModifiedDate = (Datetime) r.get('LastModifiedDate');
                info.shares.add(s);
            }
            return info;
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }

    // Manual shares only support Read/Edit (All is reserved for owner/system causes).
    @AuraEnabled
    public static void addShare(String objectApiName, Id parentId, Id userOrGroupId, String shareAccess) {
        String shareObject = SHARE_OBJECTS.get(objectApiName);
        if (shareObject == null || parentId.getSobjectType().getDescribe().getName() != objectApiName) {
            throw new AuraHandledException('Unsupported object or record.');
        }
        if (shareAccess != 'Read' && shareAccess != 'Edit') {
            throw new AuraHandledException('Access level must be Read or Edit.');
        }
        try {
            SObject s = Schema.getGlobalDescribe().get(shareObject).newSObject();
            s.put('ParentId', parentId);
            s.put('UserOrGroupId', userOrGroupId);
            s.put('AccessLevel', shareAccess);
            s.put('RowCause', 'Manual');
            Database.insert(s, AccessLevel.USER_MODE);
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }

    @AuraEnabled
    public static void removeShare(String objectApiName, Id shareId) {
        String shareObject = SHARE_OBJECTS.get(objectApiName);
        if (shareObject == null) {
            throw new AuraHandledException('Unsupported object: ' + objectApiName);
        }
        try {
            // Only Manual shares are removable; owner/rule/team shares are system-managed.
            List<SObject> rows = Database.queryWithBinds(
                'SELECT Id FROM ' + shareObject + ' WHERE Id = :shareId AND RowCause = \'Manual\'',
                new Map<String, Object>{ 'shareId' => shareId },
                AccessLevel.USER_MODE
            );
            if (rows.isEmpty()) {
                throw new AuraHandledException('Only manual shares can be removed.');
            }
            Database.delete(rows, true, AccessLevel.USER_MODE);
        } catch (AuraHandledException e) {
            throw e;
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }

    @AuraEnabled
    public static void updateShare(String objectApiName, Id shareId, String shareAccess) {
        String shareObject = SHARE_OBJECTS.get(objectApiName);
        if (shareObject == null) {
            throw new AuraHandledException('Unsupported object: ' + objectApiName);
        }
        if (shareAccess != 'Read' && shareAccess != 'Edit') {
            throw new AuraHandledException('Access level must be Read or Edit.');
        }
        try {
            // Only Manual shares are editable; owner/rule/team shares are system-managed.
            List<SObject> rows = Database.queryWithBinds(
                'SELECT Id FROM ' + shareObject + ' WHERE Id = :shareId AND RowCause = \'Manual\'',
                new Map<String, Object>{ 'shareId' => shareId },
                AccessLevel.USER_MODE
            );
            if (rows.isEmpty()) {
                throw new AuraHandledException('Only manual shares can be edited.');
            }
            rows[0].put('AccessLevel', shareAccess);
            Database.update(rows, true, AccessLevel.USER_MODE);
        } catch (AuraHandledException e) {
            throw e;
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }
}
