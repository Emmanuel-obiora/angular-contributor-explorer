import { Component, input, OnInit, signal } from '@angular/core';

import { TopUser } from './top-users.model';


@Component({
  selector: 'app-top-users',
  imports: [],
  templateUrl: './top-users.html',
  styleUrl: './top-users.scss',
})
export class TopUsers implements OnInit {
  topUsers = signal<TopUser[]>([]);
  isFetching = signal(false);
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
        "avatar": {
          "src": "assets/images/dummy-1.jpg",
          "alt": "AO"
        }
    },

    {
        "id": "u2",
        "firstName": "Obinna",
        "lastName": "Ofor",
        "avatar": {
          "src": "assets/images/dummy-2.jpg",
          "alt": "OO"
        }
    },

    {
        "id": "u3",
        "firstName": "Bello",
        "lastName": "Samuel",
        "avatar": {
          "src": "assets/images/dummy-3.jpg",
          "alt": "BS"
        }
    }
  ]

  private readonly avatarColors = [
    '#b31459', // Rose Pink
    '#4a32c3',  // Indigo
    '#059669' // Emerald Green
  ];
}
