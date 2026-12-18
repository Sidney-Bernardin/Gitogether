from typing import Annotated

import pygit2
from fastapi import APIRouter, Query, Response, status

from app.dependencies import (
    DEP_GET_REPOSITORY_RESPONSES,
    DepGetRepository,
    DepSessionAuth,
    ReponamePathParam,
    UsernamePathParam,
)
from app.env import env
from app.views import Commit, CommitsQueryParams

router = APIRouter()


@router.get("/{username}/{reponame}/code/{commit_name}/{path:path}")
async def repository_code_page(
    _: DepSessionAuth,
    username: UsernamePathParam,
    reponame: ReponamePathParam,
    commit_name: str = "",
    path: str = "",
):
    repository = pygit2.Repository(env.REPOSITORIES_PATH / username / reponame)
    commit_name = repository.head.shorthand or commit_name
    files = repository.revparse_single(f"{commit_name}:{path}")


@router.get(
    "/{username}/{reponame}/commits",
    responses={
        **DEP_GET_REPOSITORY_RESPONSES,
        200: {"model": list[Commit]},
        404: {"model": None},
    },
)
async def repository_commits(
    session: DepSessionAuth,
    repository: DepGetRepository,
    query: Annotated[CommitsQueryParams, Query()],
):
    try:
        commit_name = query.from_ or repository.head.shorthand
        commit = repository.revparse_single(f"{commit_name}")

        commits: list[Commit] = []
        for i, c in enumerate(
            repository.walk(commit.id, pygit2.enums.SortMode.TOPOLOGICAL)
        ):
            if i == query.limit:
                break

            commits.append(
                Commit(
                    id=str(c.id),
                    author_name=c.author.name,
                    message=c.message,
                    commit_time=c.commit_time,
                )
            )

        return commits

    except pygit2.NotFoundError:
        return Response(status_code=status.HTTP_404_NOT_FOUND)

    except pygit2.AmbiguousError as e:
        if (msg := e.args[0]) and str(msg).endswith(
            "ambiguous lookup - OID prefix is too short"
        ):
            return Response(status_code=status.HTTP_404_NOT_FOUND)
