import { API_URL, request, uploadFile } from './client';
import type {
  LocalImage, PhotoType, Plan, Subscription, SubscriptionOverview, UpdateProfileDto, UserAccount,
} from './types';

export const getProfile = () => request<UserAccount>({ url: '/user/profile' });

export const updateProfile = (dto: UpdateProfileDto) =>
  request<UserAccount>({ method: 'PUT', url: '/user/profile', data: dto });

export const uploadPhoto = (type: PhotoType, image: LocalImage) =>
  uploadFile<UserAccount>(`/user/photos/${type}`, image, 'PUT');

export const deletePhoto = (type: PhotoType) =>
  request<UserAccount>({ method: 'DELETE', url: `/user/photos/${type}` });

/** GET /user/photos/:type returns raw bytes for the owner; load it with the bearer token. */
export const photoSource = (type: PhotoType, token: string) => ({
  uri: `${API_URL}/user/photos/${type}`,
  headers: { Authorization: `Bearer ${token}` },
});

export const getSubscription = () => request<SubscriptionOverview>({ url: '/subscription' });

/** Paid plans only work when the backend has ALLOW_MANUAL_UPGRADE=true (no payments yet). */
export const upgradePlan = (plan: Plan) =>
  request<Subscription>({ method: 'POST', url: '/subscription/upgrade', data: { plan } });
