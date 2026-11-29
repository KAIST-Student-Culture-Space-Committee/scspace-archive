import { UserAuthBinaryEnum } from '@scspace-depot/enums/user.enum';

export function ipToNumber(ip: string): number | null {
    const ipList = ip.split(".");

    if (ipList.length !== 4) {
        return null;
    }

    let result = 0;

    for (let i = 0; i < 4; i++) {
        if (!/^(0|[1-9][0-9]*)$/.test(ipList[i])) {
            return null;
        }

        const num = Number(ipList[i]);

        if (num > 255) {
            return null;
        }

        result += num * 256 ** (3 - i);
    }

    return result;
}

export function isIpInCidr(ip: string, cidr: string): boolean {
    const cidrList = cidr.split('/');

    if (cidrList.length !== 2) {
        return false;
    }

    if (!/^(0|[1-9][0-9]*)$/.test(cidrList[1])) {
        return false;
    }

    const prefix = Number(cidrList[1]);

    if (prefix > 32) {
        return false;
    }

    const ipNum = ipToNumber(ip);
    const networkNum = ipToNumber(cidrList[0]);

    if (ipNum === null || networkNum === null) {
        return false;
    }

    const blockSize = 2 ** (32 - prefix);

    return Math.floor(ipNum / blockSize) === Math.floor(networkNum / blockSize);
}

const TRUSTED_PROXIES = ['172.16.0.0/12', '127.0.0.1/32'];

export function getClientIp(
    remoteAddress: string | undefined,
    realIpHeader: string | string[] | undefined,
): string | null {
    if (typeof remoteAddress === 'undefined') {
        return null;
    }

    let connectedIp = remoteAddress;

    if (connectedIp.startsWith('::ffff:')) {
        connectedIp = connectedIp.slice(7);
    }

    if (!TRUSTED_PROXIES.some(cidr => isIpInCidr(connectedIp, cidr))) {
        return null;
    }

    if (typeof realIpHeader !== 'string') {
        return null;
    }

    if (ipToNumber(realIpHeader) === null) {
        return null;
    }

    return realIpHeader;
}

export function isAllowedAdminIp(ip: string | null): boolean {
    if (ip === null) {
        return false;
    }

    const allowedIps = process.env.ADMIN_ALLOWED_IPS;

    if (allowedIps === undefined) {
        return false;
    }

    const allowedIpsList = allowedIps.split(",");

    return allowedIpsList.some(cidr => isIpInCidr(ip, cidr));
}

const ADMIN_ROLES = UserAuthBinaryEnum.MANAGER | UserAuthBinaryEnum.ADMIN;

export function removeAdminRoles(type: number): number {
    return type & ~ADMIN_ROLES;
}

export function isAdminIpEnforced(): boolean {
    return process.env.ADMIN_IP_ENFORCE !== 'false';
}