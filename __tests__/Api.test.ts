import { addRecipe, getRecipe, getRecipes, loginUser } from '../src/services/Api';

jest.mock('axios', () => {
  const get = jest.fn();
  const post = jest.fn();
  const mockedAxios = { create: jest.fn(() => ({ get, post })), isAxiosError: jest.fn() };

  return { __esModule: true, default: mockedAxios, __mockGet: get, __mockPost: post };
});

const axiosMock = jest.requireMock('axios') as {
  __mockGet: jest.Mock;
  __mockPost: jest.Mock;
};
const mockGet = axiosMock.__mockGet;
const mockPost = axiosMock.__mockPost;

beforeEach(() => {
  mockGet.mockReset();
  mockPost.mockReset();
});

test('gets the first ten recipe summaries from the requested offset', async () => {
  const response = { recipes: [], total: 0, skip: 0, limit: 10 };
  mockGet.mockResolvedValue({ data: response });

  await expect(getRecipes(0)).resolves.toEqual(response);
  expect(mockGet).toHaveBeenCalledWith('/recipes', {
    params: { delay: 3000, limit: 10, skip: 0, select: 'name,image,cuisine,rating' },
  });
});

test('gets the next ten recipe summaries from a later offset', async () => {
  const response = { recipes: [], total: 50, skip: 20, limit: 10 };
  mockGet.mockResolvedValue({ data: response });

  await expect(getRecipes(20)).resolves.toEqual(response);
  expect(mockGet).toHaveBeenCalledWith('/recipes', {
    params: { delay: 3000, limit: 10, skip: 20, select: 'name,image,cuisine,rating' },
  });
});

test('gets one recipe by id', async () => {
  const response = { id: 7, name: 'Soup' };
  mockGet.mockResolvedValue({ data: response });

  await expect(getRecipe(7)).resolves.toEqual(response);
  expect(mockGet).toHaveBeenCalledWith('/recipes/7', { params: { delay: 3000 } });
});

test('posts a new recipe name and cuisine', async () => {
  const response = { id: 51, name: 'Soup', cuisine: 'Italian' };
  mockPost.mockResolvedValue({ data: response });

  await expect(addRecipe('Soup', 'Italian')).resolves.toEqual(response);
  expect(mockPost).toHaveBeenCalledWith(
    '/recipes/add',
    { name: 'Soup', cuisine: 'Italian' },
    { params: { delay: 3000 } },
  );
});

test('logs in with a username and password', async () => {
  const response = { accessToken: 'access-token', username: 'emilys' };
  mockPost.mockResolvedValue({ data: response });

  await expect(loginUser('emilys', 'emilyspass')).resolves.toEqual(response);
  expect(mockPost).toHaveBeenCalledWith('/auth/login', {
    username: 'emilys',
    password: 'emilyspass',
  });
});
