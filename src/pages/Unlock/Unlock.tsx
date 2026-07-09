import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UnlockPanelManager, useGetLoginInfo } from 'lib/sdkDapp';
import { RouteNamesEnum } from 'localConstants/routes';
import { useUnlockRedirect } from './hooks';

export const Unlock = () => {
  const onUnlockRedirect = useUnlockRedirect();
  const navigate = useNavigate();
  const { isLoggedIn } = useGetLoginInfo();

  const unlockPanelManager = UnlockPanelManager.init({
    loginHandler: onUnlockRedirect,
    onClose: () => {
      navigate(RouteNamesEnum.home);
    }
  });

  const handleOpenUnlockPanel = () => {
    unlockPanelManager.openUnlockPanel();
  };

  useEffect(() => {
    if (isLoggedIn) {
      navigate(RouteNamesEnum.dashboard);
      return;
    }

    // The UnlockPanelManager renders a Web Component (mvx-unlock-panel) natively on the document body.
    // We inject custom CSS into its shadow DOM to make the drawer wider so content fits perfectly.
    // We also inject the "Create Wallet" and "Recover Wallet" buttons that the UI library left out!
    //
    // We use a MutationObserver instead of setInterval to watch for the Web Component to appear.
    // This is zero-cost until the DOM actually changes, and disconnects as soon as work is done.
    const tryInject = () => {
      const unlockPanel = document.querySelector('mvx-unlock-panel');
      if (!unlockPanel?.shadowRoot) return false;

      if (!unlockPanel.shadowRoot.querySelector('#unlock-overflow-hack')) {
        const style = document.createElement('style');
        style.id = 'unlock-overflow-hack';
        style.innerHTML = `
          :host {
            max-width: 100vw !important;
          }
        `;
        unlockPanel.shadowRoot.appendChild(style);
      }

      // 1. Inject wider drawer CSS
      const sidePanel = unlockPanel.shadowRoot.querySelector('mvx-side-panel');
      if (sidePanel?.shadowRoot) {
        if (!sidePanel.shadowRoot.querySelector('#wider-drawer-hack')) {
          const style = document.createElement('style');
          style.id = 'wider-drawer-hack';
          style.innerHTML = `
            :host {
              max-width: 100vw !important;
            }

            .side-panel-wrapper {
              max-width: 100vw !important;
              width: 100vw !important;
            }

            .side-panel-wrapper .side-panel {
              opacity: 0 !important;
              transform: none !important;
              translate: 0 0 !important;
              transition-property: opacity !important;
            }

            .side-panel-wrapper.visible .side-panel,
            .side-panel-wrapper .side-panel.visible {
              opacity: 1 !important;
              transform: none !important;
              translate: 0 0 !important;
            }

            @media (min-width: 480px) {
              .side-panel-wrapper .side-panel {
                box-sizing: border-box !important;
                width: min(600px, 90vw) !important;
                max-width: 90vw !important;
              }
            }
          `;
          sidePanel.shadowRoot.appendChild(style);
        }

        unlockPanel.setAttribute('data-overflow-ready', 'true');
      }

      // 2. Inject Create/Recover Buttons
      const footer = unlockPanel.shadowRoot.querySelector('mvx-unlock-panel-footer');
      if (footer && !unlockPanel.shadowRoot.querySelector('#custom-wallet-actions')) {
        const actionContainer = document.createElement('div');
        actionContainer.id = 'custom-wallet-actions';
        actionContainer.style.display = 'flex';
        actionContainer.style.gap = '16px';
        actionContainer.style.marginTop = '16px';

        const createBtn = document.createElement('button');
        createBtn.innerText = 'Create Wallet';
        createBtn.style.flex = '1';
        createBtn.style.padding = '12px';
        createBtn.style.borderRadius = '8px';
        createBtn.style.backgroundColor = '#23f7dd'; // MultiversX teal
        createBtn.style.color = '#000';
        createBtn.style.fontWeight = '600';
        createBtn.style.border = 'none';
        createBtn.style.cursor = 'pointer';
        createBtn.style.pointerEvents = 'auto';
        createBtn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          unlockPanel.remove(); // Force remove the modal
          window.location.assign('/create');
        });

        const recoverBtn = document.createElement('button');
        recoverBtn.innerText = 'Recover Wallet';
        recoverBtn.style.flex = '1';
        recoverBtn.style.padding = '12px';
        recoverBtn.style.borderRadius = '8px';
        recoverBtn.style.backgroundColor = 'transparent';
        recoverBtn.style.border = '1px solid #23f7dd';
        recoverBtn.style.color = '#23f7dd';
        recoverBtn.style.fontWeight = '600';
        recoverBtn.style.cursor = 'pointer';
        recoverBtn.style.fontSize = '14px';
        recoverBtn.style.pointerEvents = 'auto';
        recoverBtn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          unlockPanel.remove();
          window.location.assign('/recover');
        });

        actionContainer.appendChild(createBtn);
        actionContainer.appendChild(recoverBtn);
        footer.parentNode?.insertBefore(actionContainer, footer.nextSibling);

        // Both CSS and buttons are injected — we're done, stop observing
        return true;
      }

      return false;
    };

    // Watch before opening the panel so the shadow-DOM styles are injected
    // before the SDK's first animated frame can create horizontal overflow.
    // We do NOT disconnect after the first inject because clicking Keystore/PEM
    // causes the Web Component to re-render its footer, removing our buttons.
    // The observer stays alive so it can re-inject whenever needed.
    // The cleanup return function below disconnects it on component unmount.
    const observer = new MutationObserver(() => {
      tryInject();
    });

    observer.observe(document.body, { childList: true, subtree: true });

    handleOpenUnlockPanel();
    tryInject();

    return () => observer.disconnect();
  }, [isLoggedIn]);

  return null;
};
