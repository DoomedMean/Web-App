using System;
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http;

namespace JC.Server.Modules.Users
{
    public class UserDto
    {
        public int UserID { get; set; }
        public string UserName { get; set; } = null!;
        public int RoleID { get; set; }
        public string RoleName { get; set; } = null!;
        public bool isActive { get; set; }
    }

    public class CreateUserDto
    {
        public string UserName { get; set; } = null!;
        public string Password { get; set; } = null!;
        public int RoleID { get; set; }
        public bool IsActive { get; set; } = true;
        public string? CreatedBy { get; set; }
    }

    public class UpdateUserDto
    {
        public string? UserName { get; set; }
        public string? Password { get; set; }
        public int? RoleID { get; set; }
        public bool? IsActive { get; set; }
        public string? UpdatedBy { get; set; }
    }

    public class ChangePasswordDto
    {
        public string CurrentPassword { get; set; } = null!;
        public string NewPassword { get; set; } = null!;
        public string ConfirmPassword { get; set; } = null!;
    }

    public class ResetPasswordDto
    {
        public string UserName { get; set; } = null!;
        public string NewPassword { get; set; } = null!;
        public string ConfirmPassword { get; set; } = null!;
    }

    #region Store
    public class StoreCustomerAccountDto
    {
        public int StoreCustomerID { get; set; }
        public string StoreCustomerAccountID { get; set; } = null!;
        public string StoreCustomerAccountName { get; set; } = null!;
        public bool Sex { get; set; }
        public string BirthPlace { get; set; } = null!;
        public DateTime? BirthDate { get; set; } = null!;
        public string Email { get; set; } = null!;
        public string PhoneNumber { get; set; } = null!;
        public string? ImageUrl { get; set; }
        public bool IsActive { get; set; }
        public DateTime CreatedAt { get; set; }
        public List<StoreCustomerAddressDto>? storeCustomerAddresses { get; set; }
    }
    public class StoreCustomerAddressDto
    {
        public string? StoreCustomerAccountID { get; set; }
        public int StoreCustomerAddressID { get; set; }
        public string? Address { get; set; }
        public bool IsActive { get; set; }
    }

    public class StoreUserCreateDto
    {
        [Required(ErrorMessage = "Name is required")]
        public string Name { get; set; } = null!;

        [Required(ErrorMessage = "Email is required")]
        [EmailAddress(ErrorMessage = "Invalid email format")]
        public string Email { get; set; } = null!;

        [Required(ErrorMessage = "Password is required")]
        [MinLength(6, ErrorMessage = "Password must be at least 8 characters")]
        public string Password { get; set; } = null!;

        [Required(ErrorMessage = "Phone Number is required")]
        public string PhoneNumber { get; set; } = null!;

        [Required(ErrorMessage = "Birth place is required")]
        public string BirthPlace { get; set; } = null!;

        [Required(ErrorMessage = "Birth date is required")]
        public DateTime BirthDate { get; set; }

        [Required(ErrorMessage = "Address is required")]
        public string Address { get; set; } = null!;

        [Required(ErrorMessage = "Gender is required")]
        public string Gender { get; set; } = null!;

        public string GoogleId { get; set; }
        public IFormFile? ProfilePicture { get; set; }
        public string? ProfilePictureUrl { get; set; }
    }
    #endregion
}
