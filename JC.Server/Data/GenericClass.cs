namespace JC.Server.Data
{
    public class GenericClass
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
