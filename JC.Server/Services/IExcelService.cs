namespace JC.Server.Services
{
    public interface IExcelService
    {
        byte[] GenerateProductTemplate<T>(IEnumerable<T> data, string[] headers, Func<T, object[]> rowDataSelector);
    }
}
