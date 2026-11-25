@IsTest
private class ObjectSharingControllerTest {
    @IsTest
    static void rejectsObjectsOutsideAllowlist() {
        try {
            ObjectSharingController.getSharingInfo('Account');
            Assert.fail('Expected AuraHandledException');
        } catch (AuraHandledException e) {
            Assert.isTrue(true);
        }
    }

    @IsTest
    static void returnsOwdForBothObjects() {
        for (String api : new List<String>{ 'StnryAssetEnvrSrc', 'VehicleAssetEmssnSrc', 'Scope3EmssnSrc' }) {
            ObjectSharingController.SharingInfo info = ObjectSharingController.getSharingInfo(api);
            Assert.areEqual(api, info.objectApiName);
            Assert.isNotNull(info.internalSharingModel, 'OWD missing for ' + api);
            Assert.isNotNull(info.shares);
        }
    }

    @IsTest
    static void addRejectsBadAccessLevelAndWrongObject() {
        try {
            ObjectSharingController.addShare('StnryAssetEnvrSrc', UserInfo.getUserId(), UserInfo.getUserId(), 'All');
            Assert.fail('Expected AuraHandledException');
        } catch (AuraHandledException e) {
            Assert.isTrue(true);
        }
        try {
            // A User Id is not a StnryAssetEnvrSrc record.
            ObjectSharingController.addShare('StnryAssetEnvrSrc', UserInfo.getUserId(), UserInfo.getUserId(), 'Read');
            Assert.fail('Expected AuraHandledException');
        } catch (AuraHandledException e) {
            Assert.isTrue(true);
        }
    }

    @IsTest
    static void removeRejectsUnsupportedObject() {
        try {
            ObjectSharingController.removeShare('Account', UserInfo.getUserId());
            Assert.fail('Expected AuraHandledException');
        } catch (AuraHandledException e) {
            Assert.isTrue(true);
        }
    }

    @IsTest
    static void updateRejectsBadInput() {
        try {
            ObjectSharingController.updateShare('Account', UserInfo.getUserId(), 'Read');
            Assert.fail('Expected AuraHandledException');
        } catch (AuraHandledException e) {
            Assert.isTrue(true);
        }
        try {
            ObjectSharingController.updateShare('StnryAssetEnvrSrc', UserInfo.getUserId(), 'All');
            Assert.fail('Expected AuraHandledException');
        } catch (AuraHandledException e) {
            Assert.isTrue(true);
        }
    }
}
