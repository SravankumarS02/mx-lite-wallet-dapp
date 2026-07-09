import { useEffect, useState } from 'react';
import { useFormik } from 'formik';
import { object, string, array } from 'yup';
import { useSendTransactions } from 'hooks';
import { Address, Transaction } from 'lib/sdkCore';
import { useGetAccount, useGetNetworkConfig } from 'lib/sdkDapp';
import { useGetCollectionsQuery } from 'redux/endpoints';
import { CollectionType, NftEnumType } from 'lib/sdkDapp';
import { RouteNamesEnum } from 'localConstants/routes';

// ESDT system smart contract address (same on all networks)
const ESDT_CONTRACT_ADDRESS =
  'erd1qqqqqqqqqqqqqqqpqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqzllls8a5w6u';

export const NFT_ROLES = [
  'ESDTRoleNFTCreate',
  'ESDTRoleNFTBurn',
  'ESDTRoleNFTUpdateAttributes',
  'ESDTRoleNFTAddURI',
  'ESDTRoleNFTUpdate',
  'ESDTRoleNFTRecreate',
  'ESDTRoleModifyCreator',
  'ESDTRoleModifyRoyalties',
  'ESDTRoleSetNewURI'
];

export const SFT_ROLES = [
  'ESDTRoleNFTCreate',
  'ESDTRoleNFTBurn',
  'ESDTRoleNFTAddQuantity'
];

// Gas limit used by the SDK for setSpecialRole transactions
const GAS_LIMIT_SET_SPECIAL_ROLE = BigInt(60_000_000);

/**
 * Encodes a UTF-8 string as a hex string (used for transaction data building).
 */
const toHex = (value: string): string =>
  Array.from(new TextEncoder().encode(value))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

export const useAssignRolesForm = (initialCollectionIdentifier?: string) => {
  const { address } = useGetAccount();
  const { isLoading, data, refetch } = useGetCollectionsQuery(address);
  const [selectedCollection, setSelectedCollection] = useState<CollectionType>();

  const collections =
    data?.map((collection) => ({
      label: collection.name + ' (' + collection.collection + ')',
      value: collection.collection
    })) || [];

  const {
    network: { chainId }
  } = useGetNetworkConfig();

  const formik = useFormik({
    initialValues: {
      tokenIdentifier: { label: initialCollectionIdentifier || '', value: initialCollectionIdentifier || '' },
      tokenType: 'NonFungibleESDT',
      selectedRoles: NFT_ROLES
    },
    validationSchema: object().shape({
      tokenIdentifier: object().nullable().required('Collection is required'),
      tokenType: string().required('Required'),
      selectedRoles: array().of(string()).min(1, 'Select at least one role').required('Required')
    }),
    onSubmit: async (values) => {
      const tokenIdentifier = values.tokenIdentifier.value.trim();
      const userAddress = new Address(address);
      const rolesToAssign = values.selectedRoles;

      // Build the data field manually:
      // setSpecialRole@<hex(tokenIdentifier)>@<hex(address)>@<hex(role1)>@...
      const dataParts = [
        'setSpecialRole',
        toHex(tokenIdentifier),
        userAddress.toHex(),
        ...rolesToAssign.map(toHex)
      ];

      const transaction = new Transaction({
        sender: userAddress,
        receiver: new Address(ESDT_CONTRACT_ADDRESS),
        data: new TextEncoder().encode(dataParts.join('@')),
        gasLimit: GAS_LIMIT_SET_SPECIAL_ROLE,
        chainID: chainId
      });

      await sendTransactions([transaction]);
    }
  });

  const { sendTransactions } = useSendTransactions({
    redirectRoute: `${RouteNamesEnum.createNft}?collection=${formik.values.tokenIdentifier?.value || ''}`,
    onSuccess: () => {
      const tokenIdentifier = formik.values.tokenIdentifier?.value;
      if (tokenIdentifier) {
        const recentRoles = JSON.parse(localStorage.getItem('recent_roles_assigned') || '[]');
        if (!recentRoles.includes(tokenIdentifier)) {
          recentRoles.push(tokenIdentifier);
          localStorage.setItem('recent_roles_assigned', JSON.stringify(recentRoles));
        }
      }
    }
  });

  useEffect(() => {
    const tokenValue = formik.values.tokenIdentifier?.value;
    if (!data || !tokenValue) return;
    
    const collection = data.find((col) => col.collection === tokenValue);
    setSelectedCollection(collection);
    
    // Auto-update token type if it's an SFT or NFT
    if (collection) {
      if (collection.type === NftEnumType.SemiFungibleESDT) {
        formik.setFieldValue('tokenType', 'SemiFungibleESDT');
      } else {
        formik.setFieldValue('tokenType', 'NonFungibleESDT');
      }
      if (formik.values.tokenIdentifier.label === tokenValue) {
        formik.setFieldValue('tokenIdentifier', {
          label: collection.name + ' (' + collection.collection + ')',
          value: collection.collection
        });
      }
    }
  }, [formik.values.tokenIdentifier?.value, data]);

  // Update selected roles when tokenType changes
  useEffect(() => {
    if (formik.values.tokenType === 'SemiFungibleESDT') {
      // Only overwrite if it contains roles not in SFT_ROLES to avoid wiping user selections
      formik.setFieldValue('selectedRoles', SFT_ROLES);
    } else {
      formik.setFieldValue('selectedRoles', NFT_ROLES);
    }
  }, [formik.values.tokenType]);

  return { formik, collections, isLoading, refetch, selectedCollection };
};
