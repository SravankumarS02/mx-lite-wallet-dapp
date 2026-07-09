import { useEffect, useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import BigNumber from 'bignumber.js';
import { useFormik } from 'formik';
import { number, object, string } from 'yup';
import { useSendTransactions } from 'hooks';
import {
  Address,
  TokenManagementTransactionsFactory,
  TransactionsFactoryConfig
} from 'lib/sdkCore';
import { useGetAccount, useGetNetworkConfig } from 'lib/sdkDapp';
import { CollectionType } from 'lib/sdkDapp';
import { useGetCollectionsQuery } from 'redux/endpoints';
import { RouteNamesEnum } from 'localConstants/routes';
import { IssueNftFieldsEnum } from '../types';

export const useIssueNftForm = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { address } = useGetAccount();
  const { sendTransactions } = useSendTransactions();
  const { isLoading, data, refetch } = useGetCollectionsQuery(address);
  const {
    network: { chainId }
  } = useGetNetworkConfig();

  useEffect(() => {
    refetch();
  }, [refetch]);
  const [selectedCollection, setSelectedCollection] =
    useState<CollectionType>();

  const collections = useMemo(() => 
    data?.map((collection) => ({
      label: collection.name,
      value: collection.collection
    })) || [], [data]);

  const factory = new TokenManagementTransactionsFactory({
    config: new TransactionsFactoryConfig({ chainID: chainId })
  });

  const initialCollectionParam = searchParams.get('collection') || '';

  const formik = useFormik({
    initialValues: {
      [IssueNftFieldsEnum.name]: '',
      [IssueNftFieldsEnum.quantity]: 1,
      [IssueNftFieldsEnum.royalties]: 1,
      [IssueNftFieldsEnum.collection]: { label: '', value: initialCollectionParam },
      [IssueNftFieldsEnum.imageUrl]: ''
    },
    validationSchema: object().shape({
      name: string()
        .required('Required')
        .test(
          'validLength',
          'Must be between 3 - 50 characters long',
          (value) => Boolean(value && value.length >= 3 && value.length <= 50)
        ),
      quantity: number()
        .required('Required')
        .min(1, 'Should be greater than or equal to 1'),
      royalties: number()
        .required('Required')
        .min(0, 'Should be greater than or equal to 0')
        .max(100, 'Should be less than or equal to 100'),
      collection: object().nullable().required('Collection is required')
    }),
    onSubmit: async (values) => {
      const transaction = await factory.createTransactionForCreatingNFT(
        new Address(address),
        {
          name: values.name,
          tokenIdentifier: values.collection.value,
          royalties: new BigNumber(values.royalties.toFixed(2))
            .multipliedBy(100)
            .toNumber(),
          initialQuantity: BigInt(values.quantity),
          hash: '',
          attributes: new Uint8Array(),
          uris: [values.imageUrl]
        }
      );

      await sendTransactions([transaction]);
    }
  });

  const selectedCollectionValue = formik.values[IssueNftFieldsEnum.collection]?.value;

  useEffect(() => {
    if (!data || !selectedCollectionValue) {
      setSelectedCollection(undefined);
      return;
    }

    const collection = data.find(
      (col) => col.collection === selectedCollectionValue
    );

    setSelectedCollection(collection);

    if (collection && !formik.values[IssueNftFieldsEnum.collection]?.label) {
      formik.setFieldValue(IssueNftFieldsEnum.collection, {
        label: collection.name,
        value: collection.collection
      });
    }

    if (collection) {
      // The API returns roles assigned to the user on this collection.
      // Check if it includes 'ESDTRoleNFTCreate' or similar permissions
      // We also check localStorage in case the user JUST assigned the role and the API is still syncing
      const recentRoles = JSON.parse(localStorage.getItem('recent_roles_assigned') || '[]');
      const hasCreateRole = 
        (collection as any).canCreate || 
        (collection as any).role?.canCreate ||
        (collection as any).roles?.includes('ESDTRoleNFTCreate') ||
        (collection as any).role?.roles?.includes('ESDTRoleNFTCreate') ||
        recentRoles.includes(collection.collection);

      if (!hasCreateRole) {
        navigate(`${RouteNamesEnum.assignRoles}?collection=${collection.collection}`);
      }
    }
  }, [selectedCollectionValue, data, navigate]);

  return { formik, isLoading, collections, selectedCollection };
};
