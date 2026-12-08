import { fetchAllPages, SUPABASE_PAGE_SIZE } from './supabase-pagination';

describe('fetchAllPages', () => {
  it('stops after a short final page', async () => {
    const fetchPage = jest.fn()
      .mockResolvedValueOnce({ data: Array(SUPABASE_PAGE_SIZE).fill({ id: 'one' }), error: null })
      .mockResolvedValueOnce({ data: [{ id: 'two' }], error: null });

    const rows = await fetchAllPages<{ id: string }>(fetchPage);

    expect(rows).toHaveLength(SUPABASE_PAGE_SIZE + 1);
    expect(fetchPage).toHaveBeenNthCalledWith(1, 0, SUPABASE_PAGE_SIZE - 1);
    expect(fetchPage).toHaveBeenNthCalledWith(2, SUPABASE_PAGE_SIZE, 2 * SUPABASE_PAGE_SIZE - 1);
  });

  it('throws a page error', async () => {
    const fetchPage = jest.fn().mockResolvedValue({ data: null, error: new Error('page failed') });
    await expect(fetchAllPages(fetchPage)).rejects.toThrow('page failed');
  });
});
