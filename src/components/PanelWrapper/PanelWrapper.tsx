import { PropsWithChildren } from 'react';
import { createPortal } from 'react-dom';
import { SidePanel } from '../SidePanel';

export interface PanelWrapperProps extends PropsWithChildren {
  isOpen: boolean;
  onClose: () => void;
  panelTitle: string;
  anchor?: HTMLElement;
}

export const PanelWrapper = ({
  isOpen,
  onClose,
  panelTitle,
  children,
  anchor
}: PanelWrapperProps) => {
  const panelContent = (
    <div
      style={{
        maxHeight: 'calc(100vh - 100px)',
        overflowY: 'auto',
        overflowX: 'hidden'
      }}
    >
      <div
        style={{
          padding: '24px',
          boxSizing: 'border-box'
        }}
      >
        {children}
      </div>
    </div>
  );

  if (anchor) {
    return createPortal(panelContent, anchor);
  }

  return (
    <SidePanel
      isOpen={isOpen}
      panelTitle={panelTitle}
      showHeader={true}
      onClose={onClose}
    >
      {panelContent}
    </SidePanel>
  );
};

export default PanelWrapper;
