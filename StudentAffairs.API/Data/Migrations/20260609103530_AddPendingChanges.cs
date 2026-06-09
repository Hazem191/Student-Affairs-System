using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace StudentAffairs.API.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddPendingChanges : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 1,
                column: "PasswordHash",
                value: "$2a$11$nhwHdMjmOjDOnyFAQwflpeDT5azVHda4f3tIhFdUIyWOtMvNgifwe");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 2,
                column: "PasswordHash",
                value: "$2a$11$N3yOGVXo2QHFfLbNlhv1POqgOY/fV.nVUwqJzzwZtl02ovG7qNg/m");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 1,
                column: "PasswordHash",
                value: "$2a$11$X4/DOXrQKDCKcjnfThYg1uBadhJ24R6lz7rwzuinPKNObCj38UKHC");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 2,
                column: "PasswordHash",
                value: "$2a$11$.6y6uf2bf8uTFMOwcAnOGO.2QbcdUEkz.GDuSNVbdF3OJf5iDDsqi");
        }
    }
}
