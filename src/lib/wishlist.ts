export interface WishlistItem {
  id: string;
  name: string;
  image: string;
  price: number;
  status: 'upcoming' | 'past' | 'active';
}

const WISHLIST_KEY = 'wishlistItems';

export const getWishlist = (): WishlistItem[] => {
  const stored = localStorage.getItem(WISHLIST_KEY);
  if (!stored) return [];
  try {
    return JSON.parse(stored);
  } catch (e) {
    console.error('Failed to parse wishlist from localStorage', e);
    return [];
  }
};

export const addToWishlist = (item: WishlistItem): { success: boolean; message: string } => {
  const wishlist = getWishlist();
  const exists = wishlist.find((i) => i.id === item.id);
  
  if (exists) {
    return { success: false, message: 'Already in Wishlist' };
  }
  
  const updated = [...wishlist, item];
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(updated));
  
  // Dispatch a custom event to notify other components
  window.dispatchEvent(new Event('wishlistUpdated'));
  
  return { success: true, message: 'Added to Wishlist ❤️' };
};

export const removeFromWishlist = (id: string): void => {
  const wishlist = getWishlist();
  const updated = wishlist.filter((i) => i.id !== id);
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(updated));
  
  // Dispatch a custom event to notify other components
  window.dispatchEvent(new Event('wishlistUpdated'));
};

export const isInWishlist = (id: string): boolean => {
  const wishlist = getWishlist();
  return wishlist.some((i) => i.id === id);
};
