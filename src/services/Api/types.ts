export type RecipeSummary = {
  id: number;
  name: string;
  image?: string;
  cuisine: string;
  rating?: number;
};

export type Recipe = RecipeSummary & {
  ingredients: string[];
  instructions: string[];
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  difficulty: string;
};

export type RecipesResponse = {
  recipes: RecipeSummary[];
  total: number;
  skip: number;
  limit: number;
};

export type LoginResponse = {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender: string;
  image: string;
  accessToken: string;
  refreshToken: string;
};
