
from pydantic import BaseModel, Field, ConfigDict, field_validator
from typing import Literal
import re


class UserRegister(BaseModel):
    full_name: str = Field(min_length=2, max_length=100)
    phone: str = Field(min_length=7, max_length=20)
    password: str = Field(min_length=8, max_length=128)
    language: Literal["en", "ur"] = "en"
    consent_given: bool

    @field_validator("password")
    @classmethod
    def validate_strong_password(cls, value):
        if len(value) < 8:
            raise ValueError("Password must contain at least 8 characters.")

        if not re.search(r"[A-Z]", value):
            raise ValueError("Password must contain at least one uppercase letter.")

        if not re.search(r"[a-z]", value):
            raise ValueError("Password must contain at least one lowercase letter.")

        if not re.search(r"[0-9]", value):
            raise ValueError("Password must contain at least one number.")

        if not re.search(r"[^A-Za-z0-9\s]", value):
            raise ValueError("Password must contain at least one special character.")

        if re.search(r"\s", value):
            raise ValueError("Password must not contain spaces.")

        return value


class UserLogin(BaseModel):
    phone: str
    password: str


class UserResponse(BaseModel):
    id: int
    full_name: str
    phone: str
    language: str
    consent_given: bool

    model_config = ConfigDict(from_attributes=True)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
