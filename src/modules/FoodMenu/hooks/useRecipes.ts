import { useEffect, useState } from 'react';
import {
  addRecipe,
  getApiErrorStatus,
  getRecipes,
} from '../../../services/Api';
import type { RecipeSummary } from '../../../services/Api/types';

type UseRecipesResult = {
  recipes: RecipeSummary[];
  loading: boolean;
  error: string;
  reload: () => void;
  addDish: (name: string, cuisine: string) => Promise<boolean>;
};

export default function useRecipes(): UseRecipesResult {
  const [recipes, setRecipes] = useState<RecipeSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const loadRecipes = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await getRecipes();
        setRecipes(response.recipes);
      } catch (requestError) {
        console.log(requestError);
        setError('We could not load the dishes. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    loadRecipes();
  }, [reloadKey]);

  const reload = () => setReloadKey(previousKey => previousKey + 1);

  const addDish = async (name: string, cuisine: string) => {
    const trimmedName = name.trim();
    if (trimmedName === '') return false;

    try {
      const addedRecipe = await addRecipe(trimmedName, cuisine.trim());
      setRecipes(previousRecipes => [addedRecipe, ...previousRecipes]);
      setError('');
      return true;
    } catch (requestError) {
      console.log(requestError);
      setError(
        getApiErrorStatus(requestError) === 404
          ? "This dish isn't on the server."
          : 'We could not add the dish. Please try again.',
      );
      return false;
    }
  };

  return { recipes, loading, error, reload, addDish };
}
