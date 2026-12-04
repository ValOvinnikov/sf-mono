import { readMembers, readObject } from '@shinefold/config/content-model';

export const findMember = (value: unknown, key: string): unknown =>
  readMembers(value).find((member) => readObject(member)._key === key);
