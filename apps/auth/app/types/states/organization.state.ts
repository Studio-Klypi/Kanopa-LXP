import type { Nullable, OrganizationBranding } from '@kanopa/types';

export interface OrganizationState {
  organization: Nullable<OrganizationBranding>;
}
export const initialState: OrganizationState = {
  organization: null,
};
