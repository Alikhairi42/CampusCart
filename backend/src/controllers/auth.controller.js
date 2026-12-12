const authService = require("../services/auth.service");
const {isUserOnline ,setUserPresence} =  require("../services/presence.service");

//===============this is ali's part===========================================

const register = async (req, res, next) => {
  try {
    const {
      email,
      password,
      username,
      firstName,
      lastName,
      avatarUrl,
      gdprConsent,
      phone,
    } = req.body;

    const { user, token } = await authService.registerUser({
      email,
      password,
      username,
      firstName,
      lastName,
      gdprConsent,
      avatarUrl,
      phone,
    });

    res.cookie("token", token, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      path: "/",
    });
    res.status(201).json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          firstName: user.firstName,
          lastName: user.lastName,
          avatarUrl: user.avatarUrl,
          isOnline: isUserOnline(user.lastSeenAt),
          phone: user.phone,
        },
      },
    });
  } catch (error) {
    console.error("Register error:", error);
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const { user, token } = await authService.loginUser(email, password);

    res.cookie("token", token, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      path: "/",
    });

    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          firstName: user.firstName,
          lastName: user.lastName,
          avatarUrl: user.avatarUrl,
          phone: user.phone,
          campus: user.campus,
          isOnline: isUserOnline(user.lastSeenAt),
        },
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await authService.getUserProfile(req.user.userId);

    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          phone: user.phone,
          bio: user.bio,
          campus: user.campus,
          firstName: user.firstName,
          lastName: user.lastName,
          avatarUrl: user.avatarUrl,
          isOnline: isUserOnline(user.lastSeenAt),
          products: user.products,
        },
      },
    });
  } catch (error) {
    console.error("GetMe error:", error);
    next(error);
  }
};

const logout = async (req, res, next) => {
  try {
    await setUserPresence(req.user.userId, false);
    res.clearCookie("token", {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      path: "/",
    });
    res.status(200).json({
      success: true,
    });
  } catch (error) {
    console.error("Logout error:", error);
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  logout,
};
