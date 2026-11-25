import LightningModal from 'lightning/modal';
import { api } from 'lwc';

export default class RemoveShareModal extends LightningModal {
    @api recordName;
    @api personName;

    handleCancel() {
        this.close('cancel');
    }

    handleRemove() {
        this.close('confirm');
    }
}
