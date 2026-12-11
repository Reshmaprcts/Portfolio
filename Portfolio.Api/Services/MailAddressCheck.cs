namespace Portfolio.Api.Services;

public static class MailAddressCheck
{
    public static bool IsValid(string value) =>
        System.Net.Mail.MailAddress.TryCreate(value, out var address) &&
        string.Equals(address.Address, value, StringComparison.OrdinalIgnoreCase);
}
