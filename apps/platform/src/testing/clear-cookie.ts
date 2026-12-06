export const clearCookie = (name: string) => {
  document.cookie = `${name}=; max-age=0; path=/; SameSite=Lax`;
};
