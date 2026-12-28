export type Product = {
  id: string; // database bigint, stored as a string
  name: string;
  image: string;
  category_id: string; // matches Category.id
  quantity: string; // pack size, e.g. "500 ml"
  price: number; // numeric column converted to a number
};
