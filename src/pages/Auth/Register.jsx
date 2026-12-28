import { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import './Auth.scss'
import { getUser, registerUser } from '../../firebase';
import AppHelmet from '../AppHelmet';
import ScrollToTop from '../ScrollToTop';
import { notificationState, userState } from '../../recoil/atoms';
import { useSetRecoilState, useRecoilState } from 'recoil';
import { FiUserPlus, FiMail, FiLock, FiUser } from 'react-icons/fi';
import { pricings } from '../../data';

export const Register = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [processing, setProcessing] = useState(false);
  const setNotification = useSetRecoilState(notificationState);
  const [user, setUser] = useRecoilState(userState); // Add this line to get setUser
  const navigate = useNavigate();
  const location = useLocation();
  const to = location.state?.to || '/';

  const handleRegister = async (e) => {
    e.preventDefault();
    if (email && password) {
      setProcessing(true);
      const refreshUser = async (email) => {
        await getUser(email, setUser);
        navigate('/pricing', {//'/subscribe',
          state: { to, subscription: pricings[1] }
        });
      };
      await registerUser(username, email, password, setNotification, navigate, refreshUser);
      setProcessing(false);
    } else {
      setNotification({
        isVisible: true,
        type: 'warning',
        message: "Please fill in all fields!",
      });
    }
  }


  return (
    <div className='auth'>
      <AppHelmet title={"Register"} />
      <ScrollToTop />
      <form onSubmit={handleRegister}>
        <h1>Get Started</h1>
        <label htmlFor="email">Email:</label>
        <input type="email" id='username' placeholder="example@company.com" value={email} onChange={(e) => setEmail(e.target.value)} pattern='/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/' required />
        <label htmlFor="username">Username:</label>
        <input type="text" id='email' placeholder="username" value={username} onChange={(e) => setUsername(e.target.value)} pattern={'/^[a-zA-Z0-9._-]{4,15}$/'} required />
        <span>username should be between 4 and 15 characters long and can include letters, numbers, underscores (_), periods (.), and hyphens (-).</span>
        <label htmlFor="password">Password:</label>
        <input type="password" id='password' placeholder="******" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button type="submit" className="btn" disabled={processing}>
          <FiUserPlus /> {processing ? 'Signing up...' : 'SIGN UP'}
        </button>
      </form>
      <span>
        Already registered? Login <NavLink to='/login' className='login'>here</NavLink>
      </span>
    </div>
  )
}