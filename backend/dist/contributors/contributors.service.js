"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContributorsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
let ContributorsService = class ContributorsService {
    config;
    cache = null;
    CACHE_TTL_MS = 60 * 60 * 1000;
    constructor(config) {
        this.config = config;
    }
    getHeaders() {
        const token = this.config.get('GITHUB_TOKEN');
        return {
            Accept: 'application/vnd.github+json',
            'User-Agent': 'angular-contributor-explorer',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        };
    }
    async fetchUserProfile(login) {
        const res = await fetch(`https://api.github.com/users/${login}`, {
            headers: this.getHeaders(),
        });
        if (!res.ok) {
            console.warn(`Failed to fetch profile for ${login}: HTTP ${res.status}`);
            return { name: null, followers: 0, public_repos: 0, public_gists: 0, bio: null, company: null, location: null, created_at: null };
        }
        const profile = await res.json();
        return {
            name: profile.name ?? null,
            followers: profile.followers ?? 0,
            public_repos: profile.public_repos ?? 0,
            public_gists: profile.public_gists ?? 0,
            bio: profile.bio ?? null,
            company: profile.company ?? null,
            location: profile.location ?? null,
            created_at: profile.created_at ?? null
        };
    }
    async getAll() {
        if (this.cache && Date.now() < this.cache.expiresAt) {
            return this.cache.data;
        }
        const rawUsers = [];
        for (let page = 1; page <= 30; page++) {
            const res = await fetch(`https://api.github.com/repos/angular/angular/contributors?per_page=100&page=${page}`, { headers: this.getHeaders() });
            if (res.status === 403 || res.status === 429) {
                throw new common_1.ServiceUnavailableException('GitHub rate limit reached');
            }
            if (!res.ok) {
                throw new common_1.BadGatewayException(`GitHub responded with ${res.status}`);
            }
            const batch = (await res.json());
            rawUsers.push(...batch);
            if (batch.length < 100)
                break;
        }
        const enriched = [];
        const batchSize = 15;
        for (let i = 0; i < rawUsers.length; i += batchSize) {
            const slice = rawUsers.slice(i, i + batchSize);
            const fetchedAt = new Date().toISOString();
            const batchResults = await Promise.all(slice.map(async (item) => {
                const profile = await this.fetchUserProfile(item.login);
                return {
                    id: item.id,
                    login: item.login,
                    name: profile.name,
                    avatar_url: item.avatar_url,
                    html_url: item.html_url,
                    contributions: item.contributions,
                    type: item.type,
                    followers: profile.followers,
                    public_repos: profile.public_repos,
                    public_gists: profile.public_gists,
                    bio: profile.bio,
                    company: profile.company,
                    location: profile.location,
                    created_at: profile.created_at
                };
            }));
            enriched.push(...batchResults);
        }
        enriched.sort((a, b) => b.contributions - a.contributions);
        this.cache = {
            data: enriched,
            expiresAt: Date.now() + this.CACHE_TTL_MS,
        };
        return enriched;
    }
    async getTopThree() {
        const all = await this.getAll();
        return all.slice(0, 3);
    }
    async getById(id) {
        const all = await this.getAll();
        const contributor = all.find((c) => c.id === id);
        if (!contributor) {
            throw new common_1.NotFoundException(`Contributor with ID ${id} not found`);
        }
        return contributor;
    }
};
exports.ContributorsService = ContributorsService;
exports.ContributorsService = ContributorsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], ContributorsService);
//# sourceMappingURL=contributors.service.js.map