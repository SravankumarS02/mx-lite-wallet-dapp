import { useEffect, useState, useCallback } from 'react';
import { MvxAddressTable } from '@multiversx/sdk-dapp-ui/react';
import type {
  IndexedAccountType,
  IAddressTableData
} from '@multiversx/sdk-dapp-ui/types/types/address-table.types';
import { type MvxAddressTable as MvxAddressTablePropsType } from '@multiversx/sdk-dapp-ui/web-components/mvx-address-table';
import { DataTestIdsEnum } from 'localConstants/dataTestIds.enum';
import { getAddressPageBounds } from './helpers/getAddressPageBounds';
import type { AccessWalletType } from '../../providers/Keystore/accessWallet';
import { getKeystoreAddresses } from '../../providers/Keystore/getKeystoreAddresses';
import axios from 'axios';
import { useGetNetworkConfig } from 'lib/sdkDapp';
import { formatAmount } from 'lib/sdkDappUtils';

export interface AddressScreensPropsType
  extends Partial<MvxAddressTablePropsType> {
  kdContent: AccessWalletType['kdContent'];
  accessPassVal: string;
  addressesPerPage?: number;
  onConfirmSelectedAddress: (account: IndexedAccountType) => void;
  onPageChange?: (pageIndex: number) => void;
}

const DEFAULT_ADDRESSES_PER_PAGE = 10;

export const AddressScreens = ({
  kdContent,
  accessPassVal,
  addressesPerPage = DEFAULT_ADDRESSES_PER_PAGE,
  onPageChange,
  onConfirmSelectedAddress,
  className
}: AddressScreensPropsType) => {
  const [accounts, setAccounts] = useState<IndexedAccountType[]>(() => {
    try {
      const pageIndex = 0; // initial start index is 0
      const derived = getKeystoreAddresses({
        kdContent,
        accessPassVal,
        index: pageIndex,
        count: addressesPerPage
      });
      return derived.map((item, idx) => ({
        address: item.address,
        balance: '...',
        usdValue: '...',
        index: idx
      }));
    } catch (e) {
      return [];
    }
  });
  const [startIndex, setStartIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number>();
  const [isLoading, setIsLoading] = useState(true);

  const { network } = useGetNetworkConfig();

  const loadAccounts = useCallback(async () => {
    setIsLoading(true);

    try {
      const pageIndex = startIndex / addressesPerPage;
      const derived = getKeystoreAddresses({
        kdContent,
        accessPassVal,
        index: pageIndex,
        count: addressesPerPage
      });

      // Synchronously set accounts so MvxAddressTable doesn't show the "Ledger connecting" intro screen
      setAccounts(
        derived.map((item, idx) => ({
          address: item.address,
          balance: '...',
          usdValue: '...',
          index: startIndex + idx
        }))
      );

      const accountsWithBalances = await Promise.all(
        derived.map(async (item, idx) => {
          let formattedBalance = '';
          try {
            const response = await axios.get(
              `${network.apiAddress}/accounts/${item.address}`
            );
            const rawBalance = response.data?.balance || '0';
            
            let amount = formatAmount({
              input: rawBalance,
              decimals: 18,
              digits: 4,
              showLastNonZeroDecimal: false,
              addCommas: true
            });
            
            if (amount === '0') {
              amount = '0.0000';
            } else if (amount.includes('.')) {
              const parts = amount.split('.');
              parts[1] = parts[1].substring(0, 4).padEnd(4, '0');
              amount = parts.join('.');
            } else {
              amount += '.0000';
            }

            formattedBalance = amount;
          } catch (e) {
            console.error('Error fetching balance', e);
          }

          return {
            address: item.address,
            balance: formattedBalance,
            usdValue: formattedBalance,
            index: startIndex + idx
          };
        })
      );

      setAccounts(accountsWithBalances);
    } catch (e) {
      setAccounts([]);
    }
    setIsLoading(false);
  }, [kdContent, accessPassVal, startIndex, addressesPerPage, network]);

  useEffect(() => {
    loadAccounts();
    setSelectedIndex(undefined);
  }, [loadAccounts, startIndex]);

  // Inject custom CSS into the Web Component's Shadow DOM to style the ticker.
  // We use a MutationObserver instead of setInterval — zero CPU cost until the
  // DOM actually changes. We observe both the light DOM and the unlock panel's
  // shadow root because mvx-address-table can appear in either location.
  useEffect(() => {
    const egldLabel = network.egldLabel || 'EGLD';

    const tryInjectTicker = () => {
      // Check light DOM first, then inside the unlock panel's shadow DOM
      let addressTable: HTMLElement | null | undefined =
        document.querySelector('mvx-address-table');

      if (!addressTable) {
        const unlockPanel = document.querySelector('mvx-unlock-panel');
        if (unlockPanel?.shadowRoot) {
          addressTable = unlockPanel.shadowRoot.querySelector('mvx-address-table');
        }
      }

      if (addressTable?.shadowRoot) {
        if (!addressTable.shadowRoot.querySelector('#ticker-style')) {
          const style = document.createElement('style');
          style.id = 'ticker-style';
          style.innerHTML = `
            .address-table-list-item-balance::after {
              content: ' ${egldLabel}';
              font-size: 0.7em;
              opacity: 0.8;
              margin-left: 4px;
            }
          `;
          addressTable.shadowRoot.appendChild(style);
        }
      }
    };

    // Try immediately in case the element is already rendered
    tryInjectTicker();

    // Phase 1: observe the light DOM (covers direct page usage)
    const bodyObserver = new MutationObserver(tryInjectTicker);
    bodyObserver.observe(document.body, { childList: true, subtree: true });

    // Phase 2: also observe the unlock panel's shadow root if it exists,
    // because mvx-address-table is added there as a shadow DOM child
    let panelObserver: MutationObserver | null = null;
    const unlockPanel = document.querySelector('mvx-unlock-panel');
    if (unlockPanel?.shadowRoot) {
      panelObserver = new MutationObserver(tryInjectTicker);
      panelObserver.observe(unlockPanel.shadowRoot, { childList: true, subtree: true });
    }

    return () => {
      bodyObserver.disconnect();
      panelObserver?.disconnect();
    };
  }, [network.egldLabel]);

  const handleAccessWallet = useCallback(() => {
    if (selectedIndex == null) return;

    const selectedAccount = accounts.find((acc) => acc.index === selectedIndex);
    if (!selectedAccount) return;

    onConfirmSelectedAddress(selectedAccount);
  }, [selectedIndex, accounts, onConfirmSelectedAddress]);

  const handleSelectAccount = useCallback((event: CustomEvent) => {
    const idx = event.detail;

    if (typeof idx === 'number') {
      setSelectedIndex(idx);
    }
  }, []);

  const handlePageChange = useCallback(
    (event: CustomEvent) => {
      const pageIdx = event.detail;

      if (typeof pageIdx === 'number') {
        setStartIndex((pageIdx - 1) * addressesPerPage);
        setSelectedIndex(undefined);
        onPageChange?.(pageIdx);
      }
    },
    [addressesPerPage, onPageChange]
  );

  const accountScreenData: IAddressTableData = {
    accounts,
    startIndex,
    addressesPerPage,
    isLoading
  };
  const { first, last } = getAddressPageBounds({
    pageIndex: startIndex,
    addressesPerPage,
    accountsLength: accounts.length
  });

  return (
    <>

      <MvxAddressTable
        className={className}
        selectedIndex={selectedIndex}
        accountScreenData={accountScreenData}
        onAccessWallet={handleAccessWallet}
        onSelectAccount={handleSelectAccount}
        onPageChange={handlePageChange}
      />
    </>
  );
};
