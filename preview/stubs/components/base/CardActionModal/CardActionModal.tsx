type TProps = {
  isOpen: boolean;
  onClose: VoidFunction;
  title?: string;
  description?: string;
  testId?: string;
};

const CardActionModal = ({ isOpen, onClose, title, description, testId }: TProps) => (
  <dialog
    open={isOpen}
    onClick={onClose}
    data-testid={testId}
    style={{ position: "fixed", inset: 0, zIndex: 20, margin: "auto" }}
  >
    <strong>{title}</strong>
    <p>{description}</p>
  </dialog>
);

export default CardActionModal;
