export interface TopUser {
  id: string;
  firstName: string;
  lastName: string;
  userName?: string;
  avatar: { src: string; alt: string };
  contributions?: string;
  followers?: string;
}