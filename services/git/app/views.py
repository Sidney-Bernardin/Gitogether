from typing import Literal

from pydantic import BaseModel, Field, NonNegativeInt, NonPositiveInt, field_validator

GitService = Literal["git-upload-pack", "git-receive-pack"]


class InfoRefsQueryParams(BaseModel):
    service: GitService | None = None


class CommitsQueryParams(BaseModel):
    from_: str | None = Field(
        alias="from",
        description="Name of commit to start the list from.",
        default=None,
    )
    limit: NonNegativeInt = 50


class Commit(BaseModel):
    id: str
    author_name: str
    msg: str
    commit_time: int


class TreeFile(BaseModel):
    type: Literal["tree", "blob"]
    name: str
    commit_msg: str


class Blob(BaseModel):
    data: bytes


class Code(BaseModel):
    branches: list[str]

    tree: list[TreeFile] | None = None
    blob: bytes | None = None
    readme: bytes | None
