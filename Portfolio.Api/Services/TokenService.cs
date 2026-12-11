using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using Portfolio.Api.Models.Entities;
using Portfolio.Api.Models.Responses;

namespace Portfolio.Api.Services;

public sealed class TokenService(IConfiguration configuration)
{
    private const string Issuer = "Portfolio.Api";
    private const string Audience = "Portfolio.Client";
    private readonly string _signingKey = configuration["Jwt:Key"]
        ?? "Portfolio-Local-Development-Key-Change-Before-Deploying-2026";

    public AuthResponse CreateAuthResponse(AppUser user)
    {
        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Name, user.DisplayName)
        };
        var credentials = new SigningCredentials(
            new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_signingKey)),
            SecurityAlgorithms.HmacSha256);
        var token = new JwtSecurityToken(
            issuer: Issuer,
            audience: Audience,
            claims: claims,
            expires: DateTime.UtcNow.AddHours(12),
            signingCredentials: credentials);

        return new AuthResponse(new JwtSecurityTokenHandler().WriteToken(token),
            new UserResponse(user.Id, user.Email, user.DisplayName));
    }
}
