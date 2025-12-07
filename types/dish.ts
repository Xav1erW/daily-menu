export interface Dish {
  dish_id: string;
  name: string;
  image_url?: string;
  tags: string[];
  last_eaten?: string;
  creation_date: string;
}

export type DishFormData = Omit<Dish, 'dish_id' | 'creation_date' | 'last_eaten'>;

export const SYSTEM_TAGS = [
  '早餐',
  '午餐',
  '晚餐',
  '外卖',
  '自做'
] as const;

export type SystemTag = typeof SYSTEM_TAGS[number];
