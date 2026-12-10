import { useCallback, useEffect, useRef, useState } from 'react';
import {
  addRecipe,
  getApiErrorStatus,
  getRecipes,
} from '../../../services/Api';
import type { RecipeSummary } from '../../../services/Api/types';

type UseRecipesResult = {
  recipes: RecipeSummary[];
  total: number;
  loading: boolean;
  refreshing: boolean;
  loadingMore: boolean;
  error: string;
  loadMoreError: string;
  reload: () => void;
  refresh: () => void;
  loadMore: () => Promise<void>;
  addDish: (name: string, cuisine: string) => Promise<boolean>;
};

export default function useRecipes(): UseRecipesResult {
  const [recipes, setRecipes] = useState<RecipeSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [loadMoreError, setLoadMoreError] = useState('');
  const [nextSkip, setNextSkip] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const loadingMoreRef = useRef(false);

  const loadFirstPage = useCallback(async (isRefreshing: boolean) => {
    if (isRefreshing) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError('');
    setLoadMoreError('');

    try {
      const response = await getRecipes(0);
      setRecipes(response.recipes);
      setTotal(response.total);
      setNextSkip(response.skip + response.recipes.length);
    } catch (requestError) {
      console.log(requestError);
      setError('We could not load the dishes. Please try again.');
    } finally {
      if (isRefreshing) {
        setRefreshing(false);
      } else {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadFirstPage(false);
  }, [loadFirstPage, reloadKey]);

  const loadMore = async () => {
    if (loading || refreshing || loadingMoreRef.current || nextSkip >= total) return;

    loadingMoreRef.current = true;
    setLoadingMore(true);
    setLoadMoreError('');

    try {
      const response = await getRecipes(nextSkip);
      setRecipes(previousRecipes => [...previousRecipes, ...response.recipes]);
      setTotal(response.total);
      setNextSkip(response.skip + response.recipes.length);
    } catch (requestError) {
      console.log(requestError);
      setLoadMoreError("Couldn't load more");
    } finally {
      loadingMoreRef.current = false;
      setLoadingMore(false);
    }
  };

  const refresh = () => {
    if (loading || refreshing || loadingMoreRef.current) return;

    loadFirstPage(true);
  };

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

  return {
    recipes,
    total,
    loading,
    refreshing,
    loadingMore,
    error,
    loadMoreError,
    reload,
    refresh,
    loadMore,
    addDish,
  };
}
