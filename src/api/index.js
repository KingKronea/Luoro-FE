import { client } from './client.js';

// --- Properties ---
export const getProperties        = (filters)      => client.get('/properties', filters);
export const getProperty          = (id)           => client.get(`/properties/${id}`);
export const getSimilarProperties = (id)           => client.get(`/properties/${id}/similar`);
export const getPropertyPois      = (id, radius)   => client.get(`/properties/${id}/pois`, { radius });
export const createProperty       = (data)         => client.post('/properties', data);
export const getPhotoUploadUrl  = (propertyId, contentType) => client.post('/upload/property-photo', { propertyId, contentType });
export const savePropertyPhotos = (id, photos)               => client.post(`/properties/${id}/photos`, photos);
export const uploadPropertyPhotos = async (id, files) => {
  const uploaded = await Promise.all(
    Array.from(files).map(async (file, i) => {
      const { uploadUrl, key } = await getPhotoUploadUrl(id, file.type);
      await fetch(uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } });
      const url = new URL(uploadUrl);
      return { url: url.origin + url.pathname, isCover: i === 0, sortOrder: i };
    })
  );
  return savePropertyPhotos(id, uploaded);
};
export const updateProperty       = (id, data)     => client.put(`/properties/${id}`, data);
export const deleteProperty       = (id)           => client.del(`/properties/${id}`);
export const reportProperty       = (id, data)     => client.post(`/properties/${id}/report`, data);
export const trackView            = (id)           => client.post(`/properties/${id}/view`);

// --- Agencies ---
export const getAgencies = (params) => client.get('/agencies', params);
export const getAgency   = (id)     => client.get(`/agencies/${id}`);

// --- Agents ---
export const getAgents = (params) => client.get('/agents', params);
export const getAgent  = (id)     => client.get(`/agents/${id}`);

// --- Developers ---
export const getDevelopers = (params) => client.get('/developers', params);
export const getDeveloper  = (id)     => client.get(`/developers/${id}`);

// --- Complexes ---
export const getComplexes = (params) => client.get('/complexes', params);
export const getComplex   = (id)     => client.get(`/complexes/${id}`);

// --- Pricing ---
export const getPricing = () => client.get('/pricing');

// --- Auth ---
export const login    = (email, password) => client.post('/auth/login', { email, password });
export const register = (data)            => client.post('/auth/register', data);
export const refresh  = ()                => client.post('/auth/refresh');
export const logout   = () => {
  localStorage.removeItem('luoro_token');
  return Promise.resolve();
};

// --- Me ---
export const getMe           = ()              => client.get('/me');
export const updateMe        = (data)          => client.put('/me', data);
export const getSaved        = ()              => client.get('/me/saved');
export const addSaved        = (propertyId)    => client.post('/me/saved', { propertyId });
export const removeSaved     = (id)            => client.del(`/me/saved/${id}`);
export const getSearches     = ()              => client.get('/me/searches');
export const getSubscription = ()              => client.get('/me/subscription');
export const getWallet       = ()              => client.get('/me/wallet');
export const getMessages     = ()              => client.get('/me/messages');
export const getConversation = (convId)        => client.get(`/me/messages/${convId}`);
export const sendMessage     = (convId, text)  => client.post(`/me/messages/${convId}`, { text });

// --- Checkout ---
export const createSubscription = (data) => client.post('/checkout/subscription', data);
export const createBoost        = (data) => client.post('/checkout/boost', data);
export const createSlot         = (data) => client.post('/checkout/slot', data);
