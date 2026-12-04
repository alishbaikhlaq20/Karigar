
from app.core.security import hash_password, verify_password

password = "TaxReady@123"

# Generate password hash
hashed_password = hash_password(password)

print("Original password:", password)
print("Generated hash:", hashed_password)

# Test correct password
print("Correct password:", verify_password(password, hashed_password))

# Test incorrect password
print("Incorrect password:", verify_password("WrongPassword", hashed_password))
