export type Category = {
  id: string; // database IDs are numbers; stored as strings to match route params
  name: string;
  image: string;
  color: string;
};
