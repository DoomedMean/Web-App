namespace JC.Server.Services
{
    public interface IExcelService
    {
        Task<byte[]> GenerateProductTemplate<T>(IEnumerable<T> data, string[] headers, Func<T, object[]> rowDataSelector);
        Task<byte[]> GenerateExcelTemplate();
    }
}
