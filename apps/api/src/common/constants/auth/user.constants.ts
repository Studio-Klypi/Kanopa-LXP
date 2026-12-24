import { ASSET_INCLUDES } from '../system/asset.constants';

export const USER_INCLUDES = {
  linkedPreferences: true,
  relAvatar: {
    include: ASSET_INCLUDES,
  },
  linkedMemberships: {
    include: {
      relOrganization: {
        include: {
          relLogo: {
            include: ASSET_INCLUDES,
          },
        },
      },
    },
  },
};
