import { Component, signal, OnInit } from '@angular/core';
import { DecimalPipe } from '@angular/common';

import { TopUser } from '../home/top-users/top-users.model';
import { ContributorTable } from './contributor-table/contributor-table';

@Component({
  selector: 'app-explore',
  imports: [DecimalPipe, ContributorTable],
  templateUrl: './explore.html',
  styleUrl: './explore.scss',
})
export class Explore implements OnInit {
  topUsers = signal<TopUser[]>([]);
  failedImageIds = signal<Set<string>>(new Set());

  ngOnInit(){
    this.topUsers.set(this.dummyData);
  }

  onImageError(userId: string) {
    this.failedImageIds.update(ids => {
      const updated = new Set(ids);
      updated.add(userId);
      return updated;
    });
  }

  getInitials(user: TopUser): string {
    const first = user.firstName?.charAt(0) ?? '';
    const last = user.lastName?.charAt(0) ?? '';
    return `${first}${last}`.toUpperCase();
  }

  getAvatarColor(user: TopUser): string {
    const fullName = `${user.firstName}${user.lastName}`;
    let hash = 0;

    for (let i = 0; i < fullName.length; i++) {
      hash = fullName.charCodeAt(i) + ((hash << 5) - hash);
    }

    const index = Math.abs(hash) % this.avatarColors.length;
    return this.avatarColors[index];
  }

  private readonly dummyData = [
    {
        "id": "u1",
        "firstName": "Amara",
        "lastName": "Okafor",
        "userName": "panther",
        "avatar": {
          "src": "assets/images/dummy-1.jpg",
          "alt": "image logo"
        },
        "contributions": "4000",
        "followers": "1200"
    },

    {
        "id": "u2",
        "firstName": "Obinna",
        "lastName": "Ofor",
        "userName": "fox-glue",
        "avatar": {
          "src": "assets/images/dummy-2.jpg",
          "alt": "image logo"
        },
        "contributions": "4200",
        "followers": "1050"
    },

    {
        "id": "u3",
        "firstName": "Bello",
        "lastName": "Samuel",
        "userName": "hunter",
        "avatar": {
          "src": "assets/images/dummy-3.jpg",
          "alt": "image logo"
        },
        "contributions": "6000",
        "followers": "3009"
    }
  ]

  private readonly avatarColors = [
    '#b31459', // Rose Pink
    '#4a32c3',  // Indigo
    '#059669' // Emerald Green
  ];
}
