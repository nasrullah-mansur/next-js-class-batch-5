
enum Role {
    Admin = "Admin",
    Worker = "Worker"
}

enum Status {
    Active = "Active",
    Inactive = "Inactive"
}

export type UserType = {
    name: string;
    email: string;
    password: string;
    image?: string;
    role?: Role;
    status?: Status;

}

export type LoginType = {
    email: string;
    password: string;
}

export type LoggedInUser = {
    name: string;
    email: string;
    image?: string;
    role?: Role;
}

