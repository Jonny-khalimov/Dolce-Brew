import MemberModel from "../schema.models/Member.model";
import { LoginInput, Member, MemberInput, MemberUpdateInput } from "../libs/types/member";
import Errors, { HttpCode, Message } from "../libs/error";
import { MemberStatus, MemberType } from "../libs/enums/member.enum";
import * as bcrypt from "bcryptjs";
import { shapeIntoMongooseObjectId } from "../libs/config";
import { pickText } from "../libs/utils/pick-text";

/** The only fields a customer may set. Type, status and points are never taken from the request. */
const PROFILE_FIELDS = ["memberNick", "memberPhone", "memberAddress", "memberDesc"] as const;

class MemberService {
    private readonly memberModel;

    constructor() {
        this.memberModel = MemberModel
    }
    /** SPA **/

    public async getCoffeeShop(): Promise<Member> {
        const result = await this.memberModel
        .findOne({memberType:MemberType.USER})
        .exec();
         if(!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);
        return result;
    }

    public async signup(input: MemberInput): Promise<Member> {
        const { memberPassword, ...profile } = pickText(input, [...PROFILE_FIELDS, "memberPassword"]);
        if (!memberPassword) throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);

        const salt = await bcrypt.genSalt();
        const passwordHash = await bcrypt.hash(memberPassword, salt);

        try {
            const result = await this.memberModel.create({
                ...profile,
                memberPassword: passwordHash,
                memberType: MemberType.USER,
                memberStatus: MemberStatus.ACTIVE,
            });
            result.memberPassword = "";
            return result.toJSON();

        } catch (error) {
            console.log("Error, model:signup", error);
            throw new Errors(HttpCode.BAD_REQUEST, Message.USED_NICK_PHONE);
        }
    }

    public async login(input: LoginInput): Promise<Member> {
        const memberId = await this.checkCredentials(input);
        return await this.memberModel.findById(memberId).lean().exec();
    }

    /** Checks the nickname, the password and the status. Blocked and deleted members cannot log in. */
    private async checkCredentials(input: LoginInput): Promise<Member["_id"]> {
        const { memberNick, memberPassword } = pickText(input, ["memberNick", "memberPassword"]);
        if (!memberNick || !memberPassword) {
            throw new Errors(HttpCode.BAD_REQUEST, Message.WRONG_PASSWORD);
        }

        const member = await this.memberModel
            .findOne({ memberNick }, { memberNick: 1, memberPassword: 1, memberStatus: 1 })
            .exec();
        if (!member) throw new Errors(HttpCode.NOT_FOUND, Message.NO_MEMBER_NICK);

        const isMatch = await bcrypt.compare(memberPassword, member.memberPassword);
        if (!isMatch) throw new Errors(HttpCode.UNAUTHORIZED, Message.WRONG_PASSWORD);

        if (member.memberStatus !== MemberStatus.ACTIVE) {
            throw new Errors(HttpCode.FORBIDDEN, Message.BLOCKED_USER);
        }
        return member._id;
    }

    /** A login token lives for 24 hours, so the status is checked again on every request. */
    public async isActive(member: Member): Promise<boolean> {
        const found = await this.memberModel
            .exists({
                _id: shapeIntoMongooseObjectId(member._id),
                memberStatus: MemberStatus.ACTIVE,
            })
            .exec();
        return Boolean(found);
    }

    public async getMemberDetail(member: Member): Promise<Member> {
        const memberId = shapeIntoMongooseObjectId(member._id);
        const result = await this.memberModel
            .findOne({ _id: memberId, memberStatus: MemberStatus.ACTIVE })
            .exec();
        if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);
        return result;
    }

    public async updateMember(
        member: Member,
        input: MemberUpdateInput
    ): Promise<Member> {
        const memberId = shapeIntoMongooseObjectId(member._id);
        const result = await this.memberModel
            .findOneAndUpdate(
                { _id: memberId, memberStatus: MemberStatus.ACTIVE },
                pickText(input, [...PROFILE_FIELDS, "memberImage"]),
                { new: true }
            )
            .exec();
        if (!result) throw new Errors(HttpCode.NOT_MODIFIED, Message.UPDATE_FAILED);
        return result;
    }

    public async getTopUsers(): Promise<Member[]> {
        const result = await this.memberModel
            .find({
                memberStatus: MemberStatus.ACTIVE,
                memberPoints: { $gte: 1 },
            })
            .sort({ memberPoints: -1 }).limit(4)
            .exec();
        if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);
        return result;
    }

    public async getActiveBrewers(): Promise<Member[]> {
        const result = await this.memberModel
            .aggregate([
                {
                    $match: {
                        memberStatus: MemberStatus.ACTIVE,
                        memberType: MemberType.USER,
                    },
                },
                { $sample: { size: 4 } },
            ])
            .exec();
        return result;
    }

    public async addUserPoint(member: Member, point: number): Promise<Member> {
        const memberId = shapeIntoMongooseObjectId(member._id);

        return await this.memberModel
            .findOneAndUpdate(
                {
                    _id: memberId,
                    memberType: MemberType.USER,
                    memberStatus: MemberStatus.ACTIVE,
                },
                { $inc: { memberPoints: point } },
                { new: true }
            )
            .exec();
    }

    /** BSSR **/
    public async processSignup(input: MemberInput): Promise<Member> {
        const exist = await this.memberModel
            .findOne({ memberType: MemberType.ADMIN })
            .exec();
        if (exist) throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);

        const salt = await bcrypt.genSalt();
        input.memberPassword = await bcrypt.hash(input.memberPassword, salt);


        try {
            const result = await this.memberModel.create(input);
            result.memberPassword = "";
            return result;

        } catch (error) {
            throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
        }
    }

    public async processLogin(input: LoginInput): Promise<Member> {
        const memberId = await this.checkCredentials(input);
        return await this.memberModel.findById(memberId).exec();
    }

    /** Users get & update */

    public async getUsers(): Promise<Member[]> {
        const result = await this.memberModel.find({ memberType: MemberType.USER })

            .exec();
        if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);
        return result;
    }

    public async updateChosenUser(input: MemberUpdateInput): Promise<Member> {
        input._id = shapeIntoMongooseObjectId(input._id);
        const result = await this.memberModel
            .findByIdAndUpdate({ _id: input._id }, input, { new: true })
            .exec();
        if (!result) throw new Errors(HttpCode.NOT_MODIFIED, Message.UPDATE_FAILED);
        return result;
    }
}

export default MemberService;