import { useEffect, useState, useMemo } from 'react';
import { getAllusers, db } from '../../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import Loader from '../../components/Loader/Loader';
import UserCard from '../../components/UserCard/UserCard';
import './ListUsers.scss';
import ScrollToTop from '../../pages/ScrollToTop';
import AppHelmet from '../../pages/AppHelmet';
import { motion } from 'framer-motion';
import { Users } from 'lucide-react';
import { FiSearch, FiUsers } from 'react-icons/fi';

export default function ListUsers() {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [subscriptionFilter, setSubscriptionFilter] = useState("withLocality");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    getAllusers(setUsers, setLoading);
  }, []);

  const filteredUsers = useMemo(() => {

    users && users.length > 0 && users.forEach(user => {
      if (!user.email) return;

      const usercollref = doc(db, 'users', user.email);

      if (user.isPremium && (user.subscription == null || user.subscription == '')) {
        updateDoc(usercollref, {
          isPremium: false,
          subscription: null
        })
      }
    })

    return users.filter((user) => {
      const subscriptionMatch =
        subscriptionFilter === "All" ||
        (subscriptionFilter === "Free" && !user.isPremium) ||
        (subscriptionFilter === "Premium" && user.isPremium) ||
        (subscriptionFilter === "withLocality" && user.locality);

      const searchMatch =
        searchQuery === "" ||
        (user.username && user.username.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (user.email && user.email.toLowerCase().includes(searchQuery.toLowerCase()))// ||
      //(user.subscription && user.subscription.toLowerCase().includes(searchQuery.toLowerCase()));

      return subscriptionMatch && searchMatch;
    });
  }, [users, subscriptionFilter, searchQuery]);

  const stats = useMemo(() => {
    return {
      total: users.length,
      premium: users.filter(u => u.isPremium).length,
      free: users.filter(u => !u.isPremium).length,
      withLocality: users.filter(u => !!u.locality).length
    };
  }, [users]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.08 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4 }
    }
  };

  return (
    <div className='list-users'>
      <ScrollToTop />
      <AppHelmet title={"All Users"} />

      <div className="list-users-header">
        <h1><Users size={24} /> All Users</h1>
        <p>{users.length} registered users</p>
      </div>

      <div className="stats-bar">
        <div className="stat-item">
          <FiUsers />
          <span className="stat-value">{stats.total}</span>
          <span className="stat-label">Total</span>
        </div>
        <div className="stat-item">
          <span className="stat-value">{stats.premium}</span>
          <span className="stat-label">Premium</span>
        </div>
        <div className="stat-item">
          <span className="stat-value">{stats.free}</span>
          <span className="stat-label">Free</span>
        </div>
        <div className="stat-item">
          <span className="stat-value">{stats.withLocality}</span>
          <span className="stat-label">With Locality</span>
        </div>
      </div>

      <div className="users-toolbar">
        <div className="search-box">
          <FiSearch className="search-icon" />
          <input
            type="search"
            placeholder="Search by username, email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        {users.length > 0 && (
          <select
            onChange={(e) => setSubscriptionFilter(e.target.value)}
            value={subscriptionFilter}
            className="filter-select"
          >
            <option value="All">All Users</option>
            <option value="Free">Free Users</option>
            <option value="Premium">Premium Users</option>
            <option value="withLocality">With Locality</option>
          </select>
        )}
      </div>

      {loading && <Loader />}

      {<motion.div
        className="users-grid"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {!loading && filteredUsers.length > 0 ? filteredUsers.map(user => (
          <motion.div key={user.email} variants={itemVariants}>
            <UserCard user={user} />
          </motion.div>
        )) : (
          <div className="empty-state">
            <Users size={48} />
            <h3>No users found</h3>
          </div>
        )}
      </motion.div>}
    </div>
  );
}
