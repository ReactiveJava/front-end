export const getUserId = () => {
  const stored = localStorage.getItem('shop-user-id');
  if (stored) {
    return stored;
  }
  const generated = crypto.randomUUID();
  localStorage.setItem('shop-user-id', generated);
  return generated;
};
