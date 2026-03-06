namespace JC.Server.Shared.DTOs
{
    public class Pagination
    {
        public class PaginationResult<T>
        {
            public List<T> Items { get; set; } = new();
            public int TotalCount { get; set; }
            public int Page { get; set; } = 1;
            public int PageSize { get; set; } = 10;
        }
    }
}
