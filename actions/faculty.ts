
"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";

import connectDB from "@/lib/mongodb";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import mongoose, { type ClientSession } from "mongoose";

import User from "@/models/user";
import Faculty from "@/models/Faculty";

import {
  createFacultySchema,
  updateFacultySchema,
} from "@/lib/validations/faculty";
import { getCurrentUserAction } from "./auth";
import FacultyVote from "@/models/FacultyVote";
import { DEPARTMENTS } from "@/app/data/department";

// Check whether the current user is an active admin
export async function requireAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (!token) {
    return null;
  }

  const session = await verifySessionToken(token);

  if (!session?.userId) {
    return null;
  }

  await connectDB();

  const user = await User.findById(session.userId)
    .select("role accountStatus")
    .lean();

  if (!user || user.role !== "admin" || user.accountStatus !== "active") {
    return null;
  }

  return user;
}

// get faculty by id

export async function getFacultyById(id: string) {
  try {
    // Run dynamic database access inside the Suspense boundary
    await connection();

    // Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return null;
    }

    await connectDB();

    const faculty = await Faculty.findById(id).lean();

    if (!faculty) {
      return null;
    }

    return JSON.parse(JSON.stringify(faculty));
  } catch (error) {
    unstable_rethrow(error);
    console.error("Get faculty by ID error:", error);
    return null;
  }
}

// get faculty action



export async function getFacultyAction() {
  try {
    // Prevent this database operation from running during prerendering
    await connection();

    await connectDB();

    const faculty = await Faculty.find({})
      .sort({ name: 1 })
      .lean();

    return {
      success: true,
      faculty: faculty.map((member) => {
  const id = member._id.toString();

  return {
    ...member,
    id,
    _id: id,
    createdAt: member.createdAt
      ? new Date(member.createdAt).toISOString()
      : null,
    updatedAt: member.updatedAt
      ? new Date(member.updatedAt).toISOString()
      : null,
  };
}),
    };
  } catch (error) {
  unstable_rethrow(error);

  console.error("Get faculty error:", error);

  return {
    success: false,
    faculty: [],
    message:
      error instanceof Error ? error.message : "Unknown error",
  };
}
}





export async function voteFacultyAction(facultyId: string) {
  let session: ClientSession | null = null;

  try {
    // 1. Authenticate user
    const auth = await getCurrentUserAction();

    if (!auth.success || !auth.user) {
      return {
        success: false,
        message: "Please login to vote.",
        upvoteCount: 0,
      };
    }

    // 2. Only students can vote
    if (auth.user.role !== "student") {
      return {
        success: false,
        message: "Only students can vote.",
        upvoteCount: 0,
      };
    }

    // 3. Validate faculty ID
    if (!mongoose.Types.ObjectId.isValid(facultyId)) {
      return {
        success: false,
        message: "Invalid faculty ID.",
        upvoteCount: 0,
      };
    }

    await connectDB();

    session = await mongoose.startSession();

    let response = {
      success: false,
      message: "Voting failed.",
      upvoteCount: 0,
    };

    // 4. Perform both operations in one transaction
    await session.withTransaction(async () => {
      // Check whether the student has already voted
      const existingVote = await FacultyVote.findOne({
        facultyId,
        userId: auth.user.id,
      }).session(session!);

      if (existingVote) {
        response = {
          success: false,
          message: "You have already voted for this faculty.",
          upvoteCount: 0,
        };
        return;
      }

      // Check whether faculty exists
      const faculty = await Faculty.findById(facultyId).session(session!);

      if (!faculty) {
        response = {
          success: false,
          message: "Faculty not found.",
          upvoteCount: 0,
        };
        return;
      }

      // 5. Create vote record
      await FacultyVote.create(
        [
          {
            facultyId,
            userId: auth.user.id,
          },
        ],
        { session: session! }
      );

      // 6. Increment the faculty document's upvoteCount
      const updatedFaculty = await Faculty.findByIdAndUpdate(
        facultyId,
        {
          $inc: { upvoteCount: 1 },
        },
        {
          new: true,
          session: session!,
        }
      );

      // Make sure the faculty document was actually updated
      if (!updatedFaculty) {
        throw new Error("Faculty upvote count could not be updated.");
      }

      // 7. Return the actual updated count
      response = {
        success: true,
        message: "Your vote has been recorded successfully.",
        upvoteCount: updatedFaculty.upvoteCount,
      };
    });

    return response;
  } catch (error: unknown) {
    console.error("Faculty voting error:", error);

    const errorCode =
      typeof error === "object" && error !== null && "code" in error
        ? error.code
        : undefined;

    if (errorCode === 11000) {
      return {
        success: false,
        message: "You have already voted for this faculty.",
        upvoteCount: 0,
      };
    }

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Something went wrong while voting.",
      upvoteCount: 0,
    };
  } finally {
    if (session) {
      await session.endSession();
    }
  }
}


export async function getFacultyVoteStatusAction(facultyId: string) {
  try {
    const auth = await getCurrentUserAction();

    if (!auth.success || !auth.user) {
      return {
        success: true,
        hasVoted: false,
        isLoggedIn: false,
      };
    }

    await connectDB();

    const vote = await FacultyVote.findOne({
      facultyId,
      userId: auth.user.id,
    }).lean();

    return {
      success: true,
      hasVoted: !!vote,
      isLoggedIn: true,
    };
  } catch (error) {
    console.error("Vote status error:", error);

    return {
      success: false,
      hasVoted: false,
      isLoggedIn: false,
    };
  }
}



// Designations offered in the admin "Add faculty" form, alongside any
// designations already stored on faculty profiles.
const DEFAULT_DESIGNATIONS = [
  "Professor",
  "Associate Professor",
  "Assistant Professor",
  "Senior Lecturer",
  "Lecturer",
  "Adjunct Faculty",
];

// Next unused faculty ID: starts at (number of faculties + 1) and moves up
// until it finds one no profile uses yet.
async function getNextFacultySourceId() {
  let candidate = (await Faculty.countDocuments({})) + 1;

  while (await Faculty.exists({ sourceId: candidate })) {
    candidate += 1;
  }

  return candidate;
}

// Data the admin "Add faculty" form needs before it opens
export async function getFacultyFormOptionsAction() {
  try {
    const admin = await requireAdmin();

    if (!admin) {
      return {
        success: false as const,
        message: "Unauthorized. Admin access is required.",
      };
    }

    const [nextSourceId, storedDesignations] = await Promise.all([
      getNextFacultySourceId(),
      Faculty.distinct("designation"),
    ]);

    const designations = Array.from(
      new Set(
        [...DEFAULT_DESIGNATIONS, ...(storedDesignations as string[])]
          .map((designation) => designation?.trim())
          .filter(Boolean),
      ),
    );

    return {
      success: true as const,
      nextSourceId,
      designations,
      departments: DEPARTMENTS.map((department) => ({
        id: department._id,
        name: department.name,
      })),
    };
  } catch (error) {
    console.error("Get faculty form options error:", error);

    return {
      success: false as const,
      message: "Failed to load the faculty form.",
    };
  }
}

// CREATE FACULTY
export async function createFacultyAction(data: unknown) {
  try {
    const admin = await requireAdmin();

    if (!admin) {
      return {
        success: false,
        message: "Unauthorized. Admin access is required.",
      };
    }

    const validation = createFacultySchema.safeParse(data);

    if (!validation.success) {
      return {
        success: false,
        message: "Please check the faculty information.",
        errors: validation.error.flatten().fieldErrors,
      };
    }

    // Store department names next to the IDs, as imported profiles do.
    const departmentNames = validation.data.departmentIds
      .map(
        (departmentId) =>
          DEPARTMENTS.find((department) => department._id === departmentId)
            ?.name,
      )
      .filter((name): name is string => Boolean(name));

    if (
      departmentNames.length === 0 ||
      departmentNames.length !== validation.data.departmentIds.length
    ) {
      return {
        success: false,
        message: "Please select valid departments.",
        errors: { departmentIds: ["Select at least one valid department."] },
      };
    }

    const existingFaculty = await Faculty.findOne({
      sourceId: validation.data.sourceId,
    });

    if (existingFaculty) {
      return {
        success: false,
        message:
          "This faculty ID was just taken. Reopen the form to get a new one.",
      };
    }

    const faculty = await Faculty.create({
      ...validation.data,
      departmentNames,
    });

    revalidatePath("/faculty");
    revalidatePath("/dashboard/admin/faculty");

    return {
      success: true,
      message: "Faculty profile created successfully.",
      facultyId: faculty._id.toString(),
    };
  } catch (error) {
    console.error("Create faculty error:", error);

    return {
      success: false,
      message: "Failed to create faculty profile.",
    };
  }
}

// UPDATE FACULTY
export async function updateFacultyAction(
  id: string,
  data: unknown
) {
  try {
    const admin = await requireAdmin();

    if (!admin) {
      return {
        success: false,
        message: "Unauthorized. Admin access is required.",
      };
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return {
        success: false,
        message: "Invalid faculty ID.",
      };
    }

    const validation = updateFacultySchema.safeParse(data);

    if (!validation.success) {
      return {
        success: false,
        message: "Please check the faculty information.",
        errors: validation.error.flatten().fieldErrors,
      };
    }

    if (Object.keys(validation.data).length === 0) {
      return {
        success: false,
        message: "No changes were provided.",
      };
    }

    const faculty = await Faculty.findByIdAndUpdate(
      id,
      { $set: validation.data },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!faculty) {
      return {
        success: false,
        message: "Faculty profile not found.",
      };
    }

    revalidatePath("/faculty");

    return {
      success: true,
      message: "Faculty profile updated successfully.",
    };
  } catch (error) {
    console.error("Update faculty error:", error);

    return {
      success: false,
      message: "Failed to update faculty profile.",
    };
  }
}

// DELETE FACULTY
export async function deleteFacultyAction(id: string) {
  try {
    const admin = await requireAdmin();

    if (!admin) {
      return {
        success: false,
        message: "Unauthorized. Admin access is required.",
      };
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return {
        success: false,
        message: "Invalid faculty ID.",
      };
    }

    const faculty = await Faculty.findByIdAndDelete(id);

    if (!faculty) {
      return {
        success: false,
        message: "Faculty profile not found.",
      };
    }

    revalidatePath("/faculty");

    return {
      success: true,
      message: "Faculty profile deleted successfully.",
    };
  } catch (error) {
    console.error("Delete faculty error:", error);

    return {
      success: false,
      message: "Failed to delete faculty profile.",
    };
  }
}

// Get top 3 faculty members by upvotes
export async function getTopFacultiesAction() {
  try {
    await connectDB();

    const faculties = await Faculty.find({ profileStatus: "active" })
    .select("name designation departmentIds departmentNames upvoteCount profileImage")
    .sort({ upvoteCount: -1, name: 1 })
    .limit(3)
    .lean();

    const departmentMap: Record<number, string> = {
      114: "English",
      111: "Economic",
      116: "BBA",
      113: "L&J",
      134: "SE",
      141: "EEE",
    };

    const result = faculties.map((faculty) => {
      const departmentNames = (
        faculty as typeof faculty & {
          departmentNames?: string[];
        }
      ).departmentNames;

      const department =
        departmentNames?.[0] ||
        faculty.departmentIds
          ?.map((id) => departmentMap[Number(id)] || "")
          .filter(Boolean)[0] ||
        "University Faculty";

      return {
        id: faculty._id.toString(),
        name: faculty.name,
        designation: faculty.designation || "Faculty Member",
        department,
        upvoteCount: faculty.upvoteCount || 0,
        profileImage: faculty.profileImage || "",
      };
    });

    return {
      success: true,
      faculties: JSON.parse(JSON.stringify(result)),
    };
  } catch (error) {
    console.error("Get top faculties error:", error);

    return {
      success: false,
      faculties: [],
      message: "Failed to fetch top faculty members.",
    };
  }
}

