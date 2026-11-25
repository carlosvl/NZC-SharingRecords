import LightningModal from 'lightning/modal';
import { api } from 'lwc';

export default class AddShareModal extends LightningModal {
    @api objectApiName;
    // async (parentId, userOrGroupId, accessLevel) supplied by the opener; throws on failure.
    @api saveHandler;

    parentId = '';
    userId = '';
    accessLevel = 'Read';
    error = '';
    saving = false;
    accessOptions = [
        { label: 'Read', value: 'Read' },
        { label: 'Edit', value: 'Edit' },
    ];

    get saveDisabled() {
        return !this.parentId || !this.userId || this.saving;
    }

    handleRecord(event) {
        this.parentId = event.detail.recordId || '';
    }

    handleUser(event) {
        this.userId = event.detail.recordId || '';
    }

    handleAccess(event) {
        this.accessLevel = event.detail.value;
    }

    handleCancel() {
        this.close('cancel');
    }

    async handleSave() {
        this.saving = true;
        this.error = '';
        try {
            await this.saveHandler(this.parentId, this.userId, this.accessLevel);
            this.close('saved');
        } catch (e) {
            this.error = e?.message || 'Unable to add share.';
        } finally {
            this.saving = false;
        }
    }
}
