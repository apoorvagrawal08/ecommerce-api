from pydantic import BaseModel, ConfigDict, Field
from datetime import datetime
class ProductCreate(BaseModel):
    name: str
    description: str | None = None
    price: float
    stock: int = 0

class ProductResponse(ProductCreate):
    id: int
    model_config = ConfigDict(from_attributes=True)


class UserCreate(BaseModel):
    email: str
    password: str

class UserResponse(BaseModel):
    id: int
    email: str
    is_admin: bool
    model_config = ConfigDict(from_attributes=True)


class Token(BaseModel):
    access_token: str
    token_type: str

class CartItemCreate(BaseModel):
    product_id: int
    quantity: int = Field(default=1, gt=0)
# Field(default=1, gt=0) means the quantity defaults to 1 and must be greater than 0, so nobody can add -5 items
class CartItemResponse(BaseModel):
    id: int
    quantity: int
    product: ProductResponse
    model_config = ConfigDict(from_attributes=True)

#  CartItemResponse includes the full product inside each item, so the cart can show names and prices. That works because of the relationship we just added.

class OrderItemResponse(BaseModel):
    id: int
    quantity: int
    price: float
    product: ProductResponse
    model_config = ConfigDict(from_attributes=True)

class OrderResponse(BaseModel):
    id: int
    total: float
    created_at: datetime
    items: list[OrderItemResponse]
    model_config = ConfigDict(from_attributes=True)