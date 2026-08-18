import { expect } from 'chai';
import { beforeEach, describe, it } from 'mocha';
import p from 'proxyquire';
import sinon from 'sinon';

const proxyquire = p.noCallThru();

const authorizationMock = {
	hasPermission: sinon.stub(),
	hasAllPermission: sinon.stub(),
	hasAtLeastOnePermission: sinon.stub(),
};

const { hasPermissionAsync, hasAllPermissionAsync, hasAtLeastOnePermissionAsync } = proxyquire.load(
	'../../../../../server/lib/authorization/hasPermission',
	{
		'@rocket.chat/core-services': { Authorization: authorizationMock },
	},
);

describe('hasPermission wrappers', () => {
	beforeEach(() => {
		authorizationMock.hasPermission.reset();
		authorizationMock.hasAllPermission.reset();
		authorizationMock.hasAtLeastOnePermission.reset();
	});

	it('should forward a user id as is', async () => {
		await hasPermissionAsync('uid', 'view-c-room', 'rid');

		expect(authorizationMock.hasPermission.calledOnceWithExactly('uid', 'view-c-room', 'rid')).to.be.true;
	});

	it('should forward only _id and roles from a user object', async () => {
		await hasAllPermissionAsync({ _id: 'uid', roles: ['user'], services: { password: {} } } as any, ['view-c-room']);

		expect(authorizationMock.hasAllPermission.calledOnceWithExactly({ _id: 'uid', roles: ['user'] }, ['view-c-room'], undefined)).to.be
			.true;
	});

	it('should forward an undefined user without throwing', async () => {
		await Promise.all([
			hasPermissionAsync(undefined as any, 'view-c-room'),
			hasAllPermissionAsync(undefined as any, ['view-c-room']),
			hasAtLeastOnePermissionAsync(undefined as any, ['view-c-room']),
		]);

		expect(authorizationMock.hasPermission.calledOnceWithExactly(undefined, 'view-c-room', undefined)).to.be.true;
		expect(authorizationMock.hasAllPermission.calledOnceWithExactly(undefined, ['view-c-room'], undefined)).to.be.true;
		expect(authorizationMock.hasAtLeastOnePermission.calledOnceWithExactly(undefined, ['view-c-room'], undefined)).to.be.true;
	});
});
