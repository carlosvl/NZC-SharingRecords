import LightningModal from 'lightning/modal';
import { api } from 'lwc';

export default class EditShareModal extends LightningModal {
    @api recordName;
    @api personName;
    @api currentAccess;
    // async (accessLevel) supplied by the opener; throws on failure.
    @api saveHandler;

    selected;
    error = '';
    saving = false;
    accessOptions = [
        { label: 'Read', value: 'Read' },
        { label: 'Edit', value: 'Edit' },
    ];

    get accessLevel() {
        return this.selected ?? this.currentAccess;
    }

    get saveDisabled() {
        return this.accessLevel === this.currentAccess || this.saving;
    }

    handleAccess(event) {
        this.selected = event.detail.value;
    }

    handleCancel() {
        this.close('cancel');
    }

    async handleSave() {
        this.saving = true;
        this.error = '';
        try {
            await this.saveHandler(this.accessLevel);
            this.close('saved');
        } catch (e) {
            this.error = e?.message || 'Unable to update share.';
        } finally {
            this.saving = false;
        }
    }
}
