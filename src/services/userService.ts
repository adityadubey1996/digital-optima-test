import { fetchTenants, fetchUsers } from "@/api/users"


export const getUsers = async (id: string) => {
    const res = await fetchUsers(id);
    return res.data;
}

export const getTenants = async () => {
    const res = await fetchTenants();
    return res.data;
}