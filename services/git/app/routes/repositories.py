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
from app.views import Code, Commit, CommitsQueryParams, TreeFile

router = APIRouter()


@router.post("/")
async def create_repository():
    pass


@router.get("/{username}/{reponame}/code//{path:path}")
@router.get(
    "/{username}/{reponame}/code/{commit_name}/{path:path}",
    responses={
        **DEP_GET_REPOSITORY_RESPONSES,
        200: {"model": Code},
        404: {"model": None},
    },
)
async def repository_code(
    session: DepSessionAuth,
    repository: DepGetRepository,
    username: UsernamePathParam,
    reponame: ReponamePathParam,
    commit_name: str = "",
    path: str = "",
):
    try:
        commit_name = commit_name or repository.head.shorthand
        commit = repository.revparse_single(f"{commit_name}").peel(pygit2.Commit)
        branches = [b for b in repository.branches.local]
        files = repository.revparse_single(f"{commit_name}:{path}")

        blob: bytes | None = None
        files_views = []
        readme: bytes | None = None
        if files.type_str == "tree":
            files = files.peel(pygit2.Tree)

            files_map = {}
            for i, f in enumerate(files):
                files_map[f.name] = i
                files_views.append(
                    TreeFile(
                        name=str(f.name),
                        type="blob" if f.type == pygit2.Blob else "tree",
                        commit_msg="",
                    )
                )

                if f.name == "README.md" and f.type_str == "blob":
                    readme = f.peel(pygit2.Blob).read_raw()

            for c in repository.walk(commit.id, pygit2.enums.SortMode.TIME):
                if not c.parents:
                    break
                diff = repository.diff(c.parents[0], c)

                for d in diff.deltas:
                    p = d.new_file.path
                    if p in files_map:
                        files_views[files_map[p]].commit_msg = c.message

        elif files.type_str == "blob":
            blob = files.peel(pygit2.Blob).read_raw()

        return Code(blob=blob, tree=files_views, branches=branches, readme=readme)

    except pygit2.NotFoundError:
        return Response(status_code=status.HTTP_404_NOT_FOUND)

    except pygit2.AmbiguousError as e:
        if (msg := e.args[0]) and str(msg).endswith(
            "ambiguous lookup - OID prefix is too short"
        ):
            return Response(status_code=status.HTTP_404_NOT_FOUND)

        raise e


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
            commits.append(
                Commit(
                    id=str(c.id),
                    author_name=c.author.name,
                    msg=c.message,
                    commit_time=c.commit_time,
                )
            )

            if i == query.limit:
                break

        return commits[1:]

    except pygit2.NotFoundError:
        return Response(status_code=status.HTTP_404_NOT_FOUND)

    except pygit2.AmbiguousError as e:
        if (msg := e.args[0]) and str(msg).endswith(
            "ambiguous lookup - OID prefix is too short"
        ):
            return Response(status_code=status.HTTP_404_NOT_FOUND)

        raise e
