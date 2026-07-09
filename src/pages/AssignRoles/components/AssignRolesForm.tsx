import React from 'react';
import Select from 'react-select';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSync } from '@fortawesome/free-solid-svg-icons';
import { Button } from 'components/Button';
import { useAssignRolesForm, NFT_ROLES, SFT_ROLES } from '../hooks';
import { useSearchParams } from 'react-router-dom';
import { MxLink } from 'components/MxLink';
import { RouteNamesEnum } from 'localConstants/routes';

export const AssignRolesForm = () => {
  const [searchParams] = useSearchParams();
  const initialCollection = searchParams.get('collection') || undefined;
  const { formik: assignRolesFormik, collections, isLoading, refetch } = useAssignRolesForm(initialCollection);

  return (
    <div className='flex flex-col gap-10'>
      <div className='border-gray-300'>
        <h3 className='text-lg font-bold mb-4'>Assign Roles</h3>
        <form
          onSubmit={assignRolesFormik.handleSubmit}
          noValidate
          className='flex flex-col gap-4'
        >
          <div className='flex flex-col'>
            <div className='flex justify-between items-center mb-2'>
              <label
                htmlFor='tokenIdentifier'
                className='block text-sm font-bold'
              >
                Collection:
              </label>
              <button
                type='button'
                onClick={() => refetch()}
                className='text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1'
                title='Refresh collections'
              >
                <FontAwesomeIcon icon={faSync} spin={isLoading} /> Refresh
              </button>
            </div>
            <Select
              className='text-sm text-gray-700 placeholder-gray-400 w-full'
              id='tokenIdentifier'
              isLoading={isLoading}
              options={collections}
              name='tokenIdentifier'
              onChange={(option) =>
                assignRolesFormik.setFieldValue('tokenIdentifier', option)
              }
              onBlur={() =>
                assignRolesFormik.setFieldTouched('tokenIdentifier', true)
              }
              value={assignRolesFormik.values.tokenIdentifier}
            />
            {Boolean(assignRolesFormik.touched.tokenIdentifier) &&
              Boolean(assignRolesFormik.errors.tokenIdentifier) && (
                <div className='text-red-600 text-sm mt-1'>
                  {String(assignRolesFormik.errors.tokenIdentifier)}
                </div>
              )}
          </div>
          <div className='flex flex-col'>
            <label className='block text-sm font-bold mb-2'>Token Type:</label>
            <div className='flex flex-row gap-4'>
              <label className='flex items-center gap-2 text-sm'>
                <input
                  type='radio'
                  name='tokenType'
                  value='NonFungibleESDT'
                  checked={assignRolesFormik.values.tokenType === 'NonFungibleESDT'}
                  onChange={assignRolesFormik.handleChange}
                />
                NonFungibleESDT (NFT)
              </label>
              <label className='flex items-center gap-2 text-sm'>
                <input
                  type='radio'
                  name='tokenType'
                  value='SemiFungibleESDT'
                  checked={assignRolesFormik.values.tokenType === 'SemiFungibleESDT'}
                  onChange={assignRolesFormik.handleChange}
                />
                SemiFungibleESDT (SFT)
              </label>
            </div>
          </div>
          <div className='flex flex-col'>
            <label className='block text-sm font-bold mb-2'>Select Roles:</label>
            <div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
              {(assignRolesFormik.values.tokenType === 'NonFungibleESDT' ? NFT_ROLES : SFT_ROLES).map(role => (
                <label key={role} className='flex items-center gap-2 text-sm text-gray-700'>
                  <input
                    type='checkbox'
                    name='selectedRoles'
                    value={role}
                    checked={assignRolesFormik.values.selectedRoles.includes(role)}
                    onChange={assignRolesFormik.handleChange}
                    onBlur={assignRolesFormik.handleBlur}
                  />
                  {role}
                </label>
              ))}
            </div>
            {Boolean(assignRolesFormik.touched.selectedRoles) && Boolean(assignRolesFormik.errors.selectedRoles) && (
              <div className='text-red-600 text-sm mt-1'>
                {String(assignRolesFormik.errors.selectedRoles)}
              </div>
            )}
          </div>
          <div className='mt-4 flex flex-col align-middle'>
            <Button
              className='w-full rounded-lg bg-green-600 px-4 py-2 text-white mt-4'
              type='submit'
            >
              Assign Roles
            </Button>
            <MxLink
              className='block w-full mt-2 px-4 py-2 text-sm text-center text-blue-600'
              to={RouteNamesEnum.dashboard}
            >
              Cancel
            </MxLink>
          </div>
        </form>
      </div>
    </div>
  );
};
