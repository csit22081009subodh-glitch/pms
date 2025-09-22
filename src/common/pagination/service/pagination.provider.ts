import { Inject, Injectable } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import type { Request } from 'express';
import {
  FindOptionsRelations,
  FindOptionsSelect,
  FindOptionsWhere,
  ObjectLiteral,
  Repository,
  SelectQueryBuilder,
} from 'typeorm';
import { PaginationQueryDto } from '../dto/pagination-query.dto';
import { Paginated } from '../interface/paginated.interface';

type SearchSpec<T> = {
  columns: (keyof T | string)[];
  term?: string;
};

type PaginateOptions<T extends ObjectLiteral> = {
  repository?: Repository<T>;
  alias?: string;
  qb?: SelectQueryBuilder<T>;
  where?: FindOptionsWhere<T> | FindOptionsWhere<T>[];
  relations?: FindOptionsRelations<T>;
  select?: FindOptionsSelect<T>;
  search?: SearchSpec<T>;
  maxLimit?: number;
};

@Injectable()
export class PaginationProvider {
  constructor(@Inject(REQUEST) private readonly request: Request) {}

  async paginate<T extends ObjectLiteral>(
    dto: PaginationQueryDto,
    opts: PaginateOptions<T>,
  ): Promise<Paginated<T>> {
    const maxLimit = Math.max(1, opts.maxLimit ?? 100);
    const limit = Math.min(Math.max(1, dto.limit ?? 10), maxLimit);
    const page = Math.max(1, dto.page ?? 1);
    const offset = (page - 1) * limit;

    // ---------------------------
    // Base query builder
    // ---------------------------
    let qb: SelectQueryBuilder<T>;
    if (opts.qb) {
      qb = opts.qb;
    } else if (opts.repository) {
      const alias = opts.alias ?? opts.repository.metadata.tableName;
      qb = opts.repository.createQueryBuilder(alias);
      if (opts.where) qb.where(opts.where);
      if (opts.relations) {
        for (const rel of Object.keys(opts.relations)) {
          qb.leftJoinAndSelect(`${alias}.${rel}`, rel);
        }
      }
      if (opts.select) qb.select(this.normalizeSelect(alias, opts.select));
    } else {
      throw new Error('Provide either opts.qb or opts.repository');
    }

    const alias = qb.expressionMap.mainAlias!.name;

    // ---------------------------
    // Search handling
    // ---------------------------
    this.applySearch(qb, dto.q, opts.search);

    // ---------------------------
    // Ordering (always by created_at)
    // ---------------------------
    qb.addOrderBy(`${alias}.created_at`, dto.order ?? 'DESC', 'NULLS LAST');

    qb.skip(offset).take(limit);

    // ---------------------------
    // Execute query
    // ---------------------------
    const [rows, totalItem] = await qb.getManyAndCount();
    const totalPage = Math.max(1, Math.ceil(totalItem / limit));
    const hasNextPage = page < totalPage;
    const hasPreviousPage = page > 1;

    // ---------------------------
    // Build links
    // ---------------------------
    const baseURL = `${this.request.protocol}://${this.request.headers.host}/`;
    const url = new URL(this.request.url, baseURL);
    url.searchParams.set('limit', String(limit));
    url.searchParams.set('page', String(page));

    const mkLink = (p: number): string => {
      const clone = new URL(url.toString());
      clone.searchParams.set('page', String(p));
      return `${clone.origin}${clone.pathname}?${clone.searchParams.toString()}`;
    };

    const links = {
      first: mkLink(1),
      last: mkLink(totalPage),
      current: mkLink(page),
      next: hasNextPage ? mkLink(page + 1) : null,
      previous: hasPreviousPage ? mkLink(page - 1) : null,
    };

    const meta = {
      itemsPerPage: limit,
      totalItem,
      currentPage: page,
      totalPage,
      hasNextPage,
      hasPreviousPage,
    };

    return { data: rows, meta, links };
  }

  // ---------------------------
  // Helpers
  // ---------------------------
  private applySearch<T extends ObjectLiteral>(
    qb: SelectQueryBuilder<T>,
    searchTerm?: string,
    spec?: SearchSpec<T>,
  ) {
    if (!spec || !searchTerm) return;

    const alias = qb.expressionMap.mainAlias!.name;
    const term = searchTerm.trim();

    const whereBits: string[] = [];
    const params: Record<string, any> = { _term: `%${term}%` };

    spec.columns.forEach((col) => {
      const full = String(col).includes('.')
        ? String(col)
        : `${alias}.${String(col)}`;
      whereBits.push(`${full} ILIKE :_term`);
    });

    if (whereBits.length) {
      qb.andWhere(`(${whereBits.join(' OR ')})`, params);
    }
  }

  private normalizeSelect<T extends ObjectLiteral>(
    alias: string,
    select: FindOptionsSelect<T>,
  ): string[] {
    const pick: string[] = [];
    for (const [k, v] of Object.entries(select)) {
      if (v) pick.push(`${alias}.${k}`);
    }
    return pick.length ? pick : [`${alias}`];
  }
}
