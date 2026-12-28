type TProps = {
  isOpen: boolean;
  search: object;
  isAuthedUser: boolean;
  onClose: VoidFunction;
};

const SidebarSearchModal = ({ isOpen, onClose }: TProps) => (
  <dialog
    open={isOpen}
    onClick={onClose}
    data-testid="sidebar-search-modal"
    style={{ position: "fixed", inset: 0, zIndex: 20, margin: "auto" }}
  >
    Search opens here
  </dialog>
);

export default SidebarSearchModal;
